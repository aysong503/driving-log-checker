import {
  DrivingLogEntry,
  ReceiptEntry,
  VerificationResult,
  VerificationSummary,
  VerificationStatus,
} from './types';

const FUEL_RATE = 170; // 원/km
const MEAL_LIMIT_PER_PERSON = 15000; // 원/인

/**
 * 블루파트너스(카카오택시) 여부 판별
 */
function isBluepartners(storeName: string): boolean {
  const name = storeName.trim().toLowerCase();
  return (
    name.includes('블루파트너스') ||
    name.includes('카카오택시') ||
    name.includes('카카오t') ||
    name.includes('kakao t') ||
    name.includes('bluepartners')
  );
}

/**
 * 유류비 자동계산
 */
export function calcFuel(distanceKm: number): number {
  return Math.round(distanceKm * FUEL_RATE);
}

/**
 * 식대 한도 계산
 */
export function mealLimit(people: number): number {
  return people * MEAL_LIMIT_PER_PERSON;
}

/**
 * 운행일지 항목에서 비용 항목들을 추출
 * 한 행에 식대/주유비/통행료/주차비가 동시에 있을 수 있음
 */
interface LogExpenseItem {
  logEntry: DrivingLogEntry;
  category: string;
  amount: number;
  people: number;
}

function extractLogExpenses(log: DrivingLogEntry): LogExpenseItem[] {
  const items: LogExpenseItem[] = [];
  if (log.meal > 0) {
    items.push({ logEntry: log, category: '식대', amount: log.meal, people: log.people });
  }
  if (log.fuel > 0) {
    items.push({ logEntry: log, category: '유류비', amount: log.fuel, people: 0 });
  }
  if (log.toll > 0) {
    items.push({ logEntry: log, category: '통행료', amount: log.toll, people: 0 });
  }
  if (log.parking > 0) {
    items.push({ logEntry: log, category: '주차비', amount: log.parking, people: 0 });
  }
  return items;
}

/**
 * 핵심: 운행일지 + 영수증 매칭 검증
 */
export function runVerification(
  logs: DrivingLogEntry[],
  receipts: ReceiptEntry[]
): { results: VerificationResult[]; summary: VerificationSummary } {
  const results: VerificationResult[] = [];
  let idCounter = 0;
  const nextId = () => `vr-${++idCounter}`;

  // 영수증 사용 여부 추적
  const usedReceiptIds = new Set<string>();

  // 날짜별로 영수증 그룹핑
  const receiptsByDate = new Map<string, ReceiptEntry[]>();
  for (const r of receipts) {
    const list = receiptsByDate.get(r.date) || [];
    list.push(r);
    receiptsByDate.set(r.date, list);
  }

  // 날짜별 블루파트너스(택시) 영수증 합산
  const taxiSumByDate = new Map<string, { total: number; entries: ReceiptEntry[] }>();
  for (const [date, rList] of receiptsByDate.entries()) {
    const taxiReceipts = rList.filter((r) => isBluepartners(r.storeName));
    if (taxiReceipts.length > 0) {
      taxiSumByDate.set(date, {
        total: taxiReceipts.reduce((sum, r) => sum + r.amount, 0),
        entries: taxiReceipts,
      });
    }
  }

  // 운행일지에서 비용 항목 추출
  for (const log of logs) {
    const expenses = extractLogExpenses(log);

    if (expenses.length === 0) {
      // 비용 항목이 없는 운행일지 행 (거리만 기록 등)
      // 영수증 매칭 불필요 - 단순 기록
      continue;
    }

    const dateReceipts = receiptsByDate.get(log.date) || [];
    const availableReceipts = dateReceipts.filter((r) => !usedReceiptIds.has(r.id));

    for (const expense of expenses) {
      // 비고에 '택시' 가 있거나, 카테고리 추론
      const isTaxiExpense =
        log.note.includes('택시') ||
        log.note.includes('카카오') ||
        log.note.includes('블루파트너스');

      // 택시비 특수처리: 블루파트너스 합산 매칭
      if (isTaxiExpense && expense.category === '식대') {
        // 택시비가 식대 칸에 들어간 경우는 드묾, skip
      }

      // 금액 매칭 시도
      let matched = false;

      // 1) 정확히 일치하는 영수증 찾기
      const exactMatch = availableReceipts.find(
        (r) => !usedReceiptIds.has(r.id) && r.amount === expense.amount
      );
      if (exactMatch) {
        usedReceiptIds.add(exactMatch.id);
        results.push({
          id: nextId(),
          date: log.date,
          status: 'match',
          logEntry: log,
          receiptEntry: exactMatch,
          logAmount: expense.amount,
          receiptAmount: exactMatch.amount,
          category: expense.category,
          detail: `${expense.category} 일치 (${exactMatch.storeName})`,
        });
        matched = true;
        continue;
      }

      // 2) 식대 한도 적용 체크
      if (expense.category === '식대' && expense.people > 0) {
        const limit = mealLimit(expense.people);
        if (expense.amount === limit) {
          // 한도 금액과 같으면 → 한도 초과 영수증 찾기
          const overLimitReceipt = availableReceipts.find(
            (r) => !usedReceiptIds.has(r.id) && r.amount > limit
          );
          if (overLimitReceipt) {
            usedReceiptIds.add(overLimitReceipt.id);
            results.push({
              id: nextId(),
              date: log.date,
              status: 'limit_ok',
              logEntry: log,
              receiptEntry: overLimitReceipt,
              logAmount: expense.amount,
              receiptAmount: overLimitReceipt.amount,
              category: expense.category,
              detail: `한도적용(정상) - 영수증 ${overLimitReceipt.amount.toLocaleString()}원 > 한도 ${limit.toLocaleString()}원, 한도액 ${limit.toLocaleString()}원 청구 (${expense.people}인)`,
            });
            matched = true;
            continue;
          }
        }
      }

      // 3) 블루파트너스 택시 합산 매칭
      if (isTaxiExpense || log.note.includes('택시')) {
        const taxiData = taxiSumByDate.get(log.date);
        if (taxiData) {
          const unusedTaxiEntries = taxiData.entries.filter(
            (r) => !usedReceiptIds.has(r.id)
          );
          const unusedTaxiSum = unusedTaxiEntries.reduce(
            (sum, r) => sum + r.amount,
            0
          );
          if (unusedTaxiSum === expense.amount && unusedTaxiEntries.length > 0) {
            unusedTaxiEntries.forEach((r) => usedReceiptIds.add(r.id));
            results.push({
              id: nextId(),
              date: log.date,
              status: 'match',
              logEntry: log,
              receiptEntries: unusedTaxiEntries,
              logAmount: expense.amount,
              receiptAmount: unusedTaxiSum,
              category: '택시비',
              detail: `블루파트너스(카카오택시) ${unusedTaxiEntries.length}건 합산 일치`,
            });
            matched = true;
            continue;
          }
          // 합산이 안 맞아도 택시 합산으로 기록
          if (unusedTaxiEntries.length > 0 && !matched) {
            unusedTaxiEntries.forEach((r) => usedReceiptIds.add(r.id));
            results.push({
              id: nextId(),
              date: log.date,
              status: unusedTaxiSum === expense.amount ? 'match' : 'amount_mismatch',
              logEntry: log,
              receiptEntries: unusedTaxiEntries,
              logAmount: expense.amount,
              receiptAmount: unusedTaxiSum,
              category: '택시비',
              detail: `블루파트너스 ${unusedTaxiEntries.length}건 합산 ${unusedTaxiSum.toLocaleString()}원 (운행일지: ${expense.amount.toLocaleString()}원)`,
            });
            matched = true;
            continue;
          }
        }
      }

      // 4) 같은 날짜에 금액이 다른 영수증이 있는 경우
      if (!matched) {
        // 카테고리에 맞을 법한 영수증 찾기 (가장 가까운 금액)
        const remaining = availableReceipts.filter(
          (r) => !usedReceiptIds.has(r.id) && !isBluepartners(r.storeName)
        );

        if (remaining.length > 0) {
          // 금액이 가장 가까운 것
          const closest = remaining.reduce((prev, curr) =>
            Math.abs(curr.amount - expense.amount) <
            Math.abs(prev.amount - expense.amount)
              ? curr
              : prev
          );
          usedReceiptIds.add(closest.id);
          results.push({
            id: nextId(),
            date: log.date,
            status: 'amount_mismatch',
            logEntry: log,
            receiptEntry: closest,
            logAmount: expense.amount,
            receiptAmount: closest.amount,
            category: expense.category,
            detail: `${expense.category} 금액 불일치 - 운행일지: ${expense.amount.toLocaleString()}원, 영수증: ${closest.amount.toLocaleString()}원 (${closest.storeName})`,
          });
          matched = true;
        }
      }

      // 5) 영수증 없음
      if (!matched) {
        results.push({
          id: nextId(),
          date: log.date,
          status: 'no_receipt',
          logEntry: log,
          logAmount: expense.amount,
          receiptAmount: 0,
          category: expense.category,
          detail: `${expense.category} ${expense.amount.toLocaleString()}원 - 영수증 없음`,
        });
      }
    }
  }

  // 매칭되지 않은 영수증 → 매칭 불가
  for (const r of receipts) {
    if (!usedReceiptIds.has(r.id)) {
      results.push({
        id: nextId(),
        date: r.date,
        status: 'no_log',
        receiptEntry: r,
        logAmount: 0,
        receiptAmount: r.amount,
        category: isBluepartners(r.storeName) ? '택시비' : '기타',
        detail: `영수증만 존재 - ${r.storeName} ${r.amount.toLocaleString()}원 (운행일지 미기재)`,
      });
    }
  }

  // 날짜순 정렬
  results.sort((a, b) => a.date.localeCompare(b.date));

  // 요약
  const summary: VerificationSummary = {
    total: results.length,
    matched: results.filter(
      (r) => r.status === 'match' || r.status === 'limit_ok'
    ).length,
    mismatched: results.filter((r) => r.status === 'amount_mismatch').length,
    noReceipt: results.filter((r) => r.status === 'no_receipt').length,
    noLog: results.filter((r) => r.status === 'no_log').length,
    totalLogAmount: results.reduce((sum, r) => sum + r.logAmount, 0),
    totalReceiptAmount: results.reduce((sum, r) => sum + r.receiptAmount, 0),
  };

  return { results, summary };
}

/**
 * 상태 표시 텍스트
 */
export function statusLabel(status: VerificationStatus): string {
  switch (status) {
    case 'match':
      return '✅ 일치';
    case 'limit_ok':
      return '✅ 한도적용(정상)';
    case 'amount_mismatch':
      return '⚠️ 금액 불일치';
    case 'no_receipt':
      return '❌ 영수증 없음';
    case 'no_log':
      return '❓ 매칭 불가';
  }
}

/**
 * 상태별 CSS 색상 클래스
 */
export function statusColorClass(status: VerificationStatus): string {
  switch (status) {
    case 'match':
    case 'limit_ok':
      return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    case 'amount_mismatch':
      return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    case 'no_receipt':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
    case 'no_log':
      return 'bg-gray-100 text-gray-600 dark:bg-gray-800/50 dark:text-gray-400';
  }
}

/**
 * 상태별 행 배경 클래스
 */
export function statusRowClass(status: VerificationStatus): string {
  switch (status) {
    case 'match':
    case 'limit_ok':
      return 'bg-green-50 dark:bg-green-950/20';
    case 'amount_mismatch':
      return 'bg-red-50 dark:bg-red-950/20';
    case 'no_receipt':
      return 'bg-yellow-50 dark:bg-yellow-950/20';
    case 'no_log':
      return 'bg-gray-50 dark:bg-gray-900/20';
  }
}
