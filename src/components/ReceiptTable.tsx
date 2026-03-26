'use client';

import { ReceiptEntry } from '@/lib/types';

interface Props {
  entries: ReceiptEntry[];
  onChange: (entries: ReceiptEntry[]) => void;
}

function newEntry(): ReceiptEntry {
  return {
    id: `rcpt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: '',
    amount: 0,
    storeName: '',
    cardName: '',
    time: '',
  };
}

export default function ReceiptTable({ entries, onChange }: Props) {
  const addRow = () => {
    onChange([...entries, newEntry()]);
  };

  const deleteRow = (id: string) => {
    onChange(entries.filter((e) => e.id !== id));
  };

  const updateField = (id: string, field: keyof ReceiptEntry, value: string | number) => {
    onChange(
      entries.map((e) => (e.id === id ? { ...e, [field]: value } : e))
    );
  };

  const inputClass =
    'w-full px-2 py-1.5 text-sm bg-transparent border border-slate-200 dark:border-slate-700 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500';
  const numInputClass = inputClass + ' text-right';

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
      <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold">전자영수증 입력</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            블루파트너스(카카오택시)는 같은 날짜 건이 자동 합산됩니다
          </p>
        </div>
        <button
          onClick={addRow}
          className="px-3 py-1.5 text-sm bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors flex items-center gap-1"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          행 추가
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300">
              <th className="px-2 py-2.5 text-left font-medium w-[120px]">날짜</th>
              <th className="px-2 py-2.5 text-right font-medium w-[120px]">결제금액</th>
              <th className="px-2 py-2.5 text-left font-medium">가맹점명</th>
              <th className="px-2 py-2.5 text-left font-medium w-[140px]">결제카드</th>
              <th className="px-2 py-2.5 text-left font-medium w-[100px]">결제시간</th>
              <th className="px-2 py-2.5 w-[40px]"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {entries.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8 text-slate-400 dark:text-slate-500">
                  &ldquo;행 추가&rdquo; 버튼을 눌러 영수증을 입력하세요
                </td>
              </tr>
            ) : (
              entries.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                  <td className="px-1 py-1">
                    <input
                      type="date"
                      value={entry.date}
                      onChange={(e) => updateField(entry.id, 'date', e.target.value)}
                      className={inputClass}
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      type="number"
                      value={entry.amount || ''}
                      onChange={(e) => updateField(entry.id, 'amount', Number(e.target.value))}
                      placeholder="0"
                      min="0"
                      className={numInputClass}
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      type="text"
                      value={entry.storeName}
                      onChange={(e) => updateField(entry.id, 'storeName', e.target.value)}
                      placeholder="가맹점명"
                      className={inputClass}
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      type="text"
                      value={entry.cardName}
                      onChange={(e) => updateField(entry.id, 'cardName', e.target.value)}
                      placeholder="결제카드"
                      className={inputClass}
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      type="time"
                      value={entry.time}
                      onChange={(e) => updateField(entry.id, 'time', e.target.value)}
                      className={inputClass}
                    />
                  </td>
                  <td className="px-1 py-1 text-center">
                    <button
                      onClick={() => deleteRow(entry.id)}
                      className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                      title="행 삭제"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {entries.length > 0 && (
            <tfoot>
              <tr className="bg-slate-50 dark:bg-slate-800/50 font-medium text-sm">
                <td className="px-2 py-2 text-right">합계</td>
                <td className="px-2 py-2 text-right">
                  {entries.reduce((s, e) => s + e.amount, 0).toLocaleString()}원
                </td>
                <td colSpan={4} className="px-2 py-2 text-slate-500">
                  {entries.length}건
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
