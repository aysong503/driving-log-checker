// 운행일지 한 행
export interface DrivingLogEntry {
  id: string;
  date: string;           // YYYY-MM-DD
  from: string;           // 출발지
  to: string;             // 도착지
  distanceKm: number;     // 주행거리(km)
  people: number;         // 인원
  meal: number;           // 식대
  fuel: number;           // 주유비 (auto: km × 170)
  toll: number;           // 통행료
  parking: number;        // 주차비
  note: string;           // 비고
}

// 전자영수증 한 행
export interface ReceiptEntry {
  id: string;
  date: string;           // YYYY-MM-DD
  amount: number;         // 결제금액
  storeName: string;      // 가맹점명
  cardName: string;       // 결제카드
  time: string;           // 결제시간 HH:mm
}

// 검증 결과 상태
export type VerificationStatus =
  | 'match'               // ✅ 일치
  | 'limit_ok'            // ✅ 한도적용(정상)
  | 'amount_mismatch'     // ⚠️ 금액 불일치
  | 'no_receipt'          // ❌ 영수증 없음
  | 'no_log';             // ❓ 매칭 불가 (영수증만 있음)

// 검증 결과 한 행
export interface VerificationResult {
  id: string;
  date: string;
  status: VerificationStatus;
  logEntry?: DrivingLogEntry;
  receiptEntry?: ReceiptEntry;
  // 블루파트너스(택시) 합산인 경우 복수 영수증
  receiptEntries?: ReceiptEntry[];
  logAmount: number;      // 운행일지 금액
  receiptAmount: number;  // 영수증 금액
  category: string;       // 식대/유류비/통행료/주차비/택시비 등
  detail: string;         // 상세 설명
}

// 검증 요약
export interface VerificationSummary {
  total: number;
  matched: number;        // match + limit_ok
  mismatched: number;     // amount_mismatch
  noReceipt: number;      // no_receipt
  noLog: number;          // no_log
  totalLogAmount: number;
  totalReceiptAmount: number;
}

// 비용 카테고리
export type ExpenseCategory = 'meal' | 'fuel' | 'toll' | 'parking' | 'taxi' | 'other';
