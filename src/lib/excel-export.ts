import * as XLSX from 'xlsx';
import { DrivingLogEntry, ReceiptEntry, VerificationResult, VerificationSummary } from './types';
import { statusLabel } from './verification';

/**
 * 엑셀 내보내기 - 3개 시트
 */
export function exportToExcel(
  results: VerificationResult[],
  summary: VerificationSummary,
  logs: DrivingLogEntry[],
  receipts: ReceiptEntry[]
): void {
  const wb = XLSX.utils.book_new();

  // === Sheet 1: 검증결과 ===
  const verificationData = [
    ['운행일지 검증결과'],
    [],
    ['검증 요약'],
    ['총 항목', summary.total],
    ['일치', summary.matched],
    ['금액 불일치', summary.mismatched],
    ['영수증 없음', summary.noReceipt],
    ['매칭 불가', summary.noLog],
    ['운행일지 총액', summary.totalLogAmount],
    ['영수증 총액', summary.totalReceiptAmount],
    [],
    [
      '날짜',
      '상태',
      '카테고리',
      '운행일지 금액',
      '영수증 금액',
      '차이',
      '출발지',
      '도착지',
      '가맹점명',
      '상세',
    ],
  ];

  for (const r of results) {
    verificationData.push([
      r.date,
      statusLabel(r.status).replace(/[✅⚠️❌❓]/g, '').trim(),
      r.category,
      r.logAmount as unknown as string,
      r.receiptAmount as unknown as string,
      (r.logAmount - r.receiptAmount) as unknown as string,
      r.logEntry?.from || '',
      r.logEntry?.to || '',
      r.receiptEntry?.storeName || (r.receiptEntries?.map((e) => e.storeName).join(', ') || ''),
      r.detail,
    ]);
  }

  // 합계행
  verificationData.push([]);
  verificationData.push([
    '합계',
    '',
    '',
    summary.totalLogAmount as unknown as string,
    summary.totalReceiptAmount as unknown as string,
    (summary.totalLogAmount - summary.totalReceiptAmount) as unknown as string,
    '',
    '',
    '',
    '',
  ]);

  const ws1 = XLSX.utils.aoa_to_sheet(verificationData);

  // 열 너비 설정
  ws1['!cols'] = [
    { wch: 12 }, // 날짜
    { wch: 16 }, // 상태
    { wch: 10 }, // 카테고리
    { wch: 14 }, // 운행일지 금액
    { wch: 14 }, // 영수증 금액
    { wch: 14 }, // 차이
    { wch: 16 }, // 출발지
    { wch: 16 }, // 도착지
    { wch: 20 }, // 가맹점명
    { wch: 40 }, // 상세
  ];

  XLSX.utils.book_append_sheet(wb, ws1, '검증결과');

  // === Sheet 2: 운행일지 원본 ===
  const logData = [
    ['운행일지 원본'],
    [],
    [
      '날짜',
      '출발지',
      '도착지',
      '주행거리(km)',
      '유류비',
      '인원',
      '식대',
      '통행료',
      '주차비',
      '비고',
    ],
  ];

  let totalFuel = 0;
  let totalMeal = 0;
  let totalToll = 0;
  let totalParking = 0;
  let totalKm = 0;

  for (const log of logs) {
    logData.push([
      log.date,
      log.from,
      log.to,
      log.distanceKm as unknown as string,
      log.fuel as unknown as string,
      log.people as unknown as string,
      log.meal as unknown as string,
      log.toll as unknown as string,
      log.parking as unknown as string,
      log.note,
    ]);
    totalKm += log.distanceKm;
    totalFuel += log.fuel;
    totalMeal += log.meal;
    totalToll += log.toll;
    totalParking += log.parking;
  }

  logData.push([]);
  logData.push([
    '합계',
    '',
    '',
    totalKm as unknown as string,
    totalFuel as unknown as string,
    '',
    totalMeal as unknown as string,
    totalToll as unknown as string,
    totalParking as unknown as string,
    '',
  ]);

  const ws2 = XLSX.utils.aoa_to_sheet(logData);
  ws2['!cols'] = [
    { wch: 12 },
    { wch: 16 },
    { wch: 16 },
    { wch: 12 },
    { wch: 12 },
    { wch: 6 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 20 },
  ];
  XLSX.utils.book_append_sheet(wb, ws2, '운행일지 원본');

  // === Sheet 3: 영수증 목록 ===
  const receiptData = [
    ['전자영수증 목록'],
    [],
    ['날짜', '결제금액', '가맹점명', '결제카드', '결제시간'],
  ];

  let totalReceiptAmt = 0;

  for (const r of receipts) {
    receiptData.push([
      r.date,
      r.amount as unknown as string,
      r.storeName,
      r.cardName,
      r.time,
    ]);
    totalReceiptAmt += r.amount;
  }

  receiptData.push([]);
  receiptData.push([
    '합계',
    totalReceiptAmt as unknown as string,
    '',
    '',
    '',
  ]);

  const ws3 = XLSX.utils.aoa_to_sheet(receiptData);
  ws3['!cols'] = [
    { wch: 12 },
    { wch: 14 },
    { wch: 24 },
    { wch: 16 },
    { wch: 10 },
  ];
  XLSX.utils.book_append_sheet(wb, ws3, '영수증 목록');

  // 파일 다운로드
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  XLSX.writeFile(wb, `운행일지_검증결과_${today}.xlsx`);
}
