'use client';

import {
  VerificationResult,
  VerificationSummary,
  DrivingLogEntry,
  ReceiptEntry,
} from '@/lib/types';
import {
  statusLabel,
  statusColorClass,
  statusRowClass,
} from '@/lib/verification';
import { exportToExcel } from '@/lib/excel-export';

interface Props {
  results: VerificationResult[];
  summary: VerificationSummary;
  logs: DrivingLogEntry[];
  receipts: ReceiptEntry[];
}

export default function VerificationDashboard({
  results,
  summary,
  logs,
  receipts,
}: Props) {
  const handleExport = () => {
    exportToExcel(results, summary, logs, receipts);
  };

  if (results.length === 0) {
    return null;
  }

  const matchRate =
    summary.total > 0
      ? Math.round((summary.matched / summary.total) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* 요약 카드들 */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">검증 결과</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              매칭률 {matchRate}% ({summary.matched}/{summary.total}건)
            </p>
          </div>
          <button
            onClick={handleExport}
            className="px-4 py-2 text-sm bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 hover:bg-slate-700 dark:hover:bg-slate-300 rounded-lg transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            엑셀 다운로드
          </button>
        </div>

        {/* 요약 통계 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-slate-200 dark:bg-slate-800">
          <SummaryCard
            label="총 항목"
            value={summary.total}
            unit="건"
            color="text-slate-700 dark:text-slate-200"
          />
          <SummaryCard
            label="일치"
            value={summary.matched}
            unit="건"
            color="text-green-600 dark:text-green-400"
          />
          <SummaryCard
            label="금액 불일치"
            value={summary.mismatched}
            unit="건"
            color="text-red-600 dark:text-red-400"
          />
          <SummaryCard
            label="영수증 없음"
            value={summary.noReceipt}
            unit="건"
            color="text-yellow-600 dark:text-yellow-400"
          />
          <SummaryCard
            label="운행일지 총액"
            value={summary.totalLogAmount}
            unit="원"
            color="text-blue-600 dark:text-blue-400"
            isCurrency
          />
          <SummaryCard
            label="영수증 총액"
            value={summary.totalReceiptAmount}
            unit="원"
            color="text-emerald-600 dark:text-emerald-400"
            isCurrency
          />
        </div>
      </div>

      {/* 매칭률 바 */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">매칭률</span>
          <span className="text-sm font-semibold">{matchRate}%</span>
        </div>
        <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              matchRate >= 80
                ? 'bg-green-500'
                : matchRate >= 50
                ? 'bg-yellow-500'
                : 'bg-red-500'
            }`}
            style={{ width: `${matchRate}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-slate-500">
          <span>
            금액 차이:{' '}
            <span
              className={
                summary.totalLogAmount - summary.totalReceiptAmount === 0
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-red-600 dark:text-red-400'
              }
            >
              {(summary.totalLogAmount - summary.totalReceiptAmount).toLocaleString()}원
            </span>
          </span>
          <span>매칭 불가: {summary.noLog}건</span>
        </div>
      </div>

      {/* 상세 결과 테이블 */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-semibold">상세 검증 결과</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300">
                <th className="px-3 py-2.5 text-left font-medium">날짜</th>
                <th className="px-3 py-2.5 text-left font-medium">상태</th>
                <th className="px-3 py-2.5 text-left font-medium">카테고리</th>
                <th className="px-3 py-2.5 text-right font-medium">운행일지</th>
                <th className="px-3 py-2.5 text-right font-medium">영수증</th>
                <th className="px-3 py-2.5 text-right font-medium">차이</th>
                <th className="px-3 py-2.5 text-left font-medium hidden md:table-cell">상세</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {results.map((r) => (
                <tr key={r.id} className={statusRowClass(r.status)}>
                  <td className="px-3 py-2 whitespace-nowrap">{r.date}</td>
                  <td className="px-3 py-2">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap ${statusColorClass(
                        r.status
                      )}`}
                    >
                      {statusLabel(r.status)}
                    </span>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">{r.category}</td>
                  <td className="px-3 py-2 text-right whitespace-nowrap">
                    {r.logAmount > 0 ? r.logAmount.toLocaleString() : '-'}
                  </td>
                  <td className="px-3 py-2 text-right whitespace-nowrap">
                    {r.receiptAmount > 0 ? r.receiptAmount.toLocaleString() : '-'}
                  </td>
                  <td className="px-3 py-2 text-right whitespace-nowrap">
                    {r.logAmount - r.receiptAmount !== 0 ? (
                      <span
                        className={
                          r.logAmount - r.receiptAmount > 0
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-blue-600 dark:text-blue-400'
                        }
                      >
                        {(r.logAmount - r.receiptAmount).toLocaleString()}
                      </span>
                    ) : (
                      <span className="text-slate-400">0</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-slate-600 dark:text-slate-400 hidden md:table-cell text-xs max-w-[300px] truncate">
                    {r.detail}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 dark:bg-slate-800/50 font-semibold">
                <td colSpan={3} className="px-3 py-2.5">합계</td>
                <td className="px-3 py-2.5 text-right">
                  {summary.totalLogAmount.toLocaleString()}
                </td>
                <td className="px-3 py-2.5 text-right">
                  {summary.totalReceiptAmount.toLocaleString()}
                </td>
                <td className="px-3 py-2.5 text-right">
                  <span
                    className={
                      summary.totalLogAmount - summary.totalReceiptAmount === 0
                        ? 'text-green-600'
                        : 'text-red-600'
                    }
                  >
                    {(summary.totalLogAmount - summary.totalReceiptAmount).toLocaleString()}
                  </span>
                </td>
                <td className="hidden md:table-cell"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  unit,
  color,
  isCurrency,
}: {
  label: string;
  value: number;
  unit: string;
  color: string;
  isCurrency?: boolean;
}) {
  return (
    <div className="bg-white dark:bg-slate-900 p-4">
      <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">{label}</div>
      <div className={`text-lg font-bold ${color}`}>
        {isCurrency ? value.toLocaleString() : value}
        <span className="text-xs font-normal ml-0.5">{unit}</span>
      </div>
    </div>
  );
}
