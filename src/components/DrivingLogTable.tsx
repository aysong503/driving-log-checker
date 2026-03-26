'use client';

import { DrivingLogEntry } from '@/lib/types';
import { calcFuel } from '@/lib/verification';

interface Props {
  entries: DrivingLogEntry[];
  onChange: (entries: DrivingLogEntry[]) => void;
}

function newEntry(): DrivingLogEntry {
  return {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: '',
    from: '',
    to: '',
    distanceKm: 0,
    people: 1,
    meal: 0,
    fuel: 0,
    toll: 0,
    parking: 0,
    note: '',
  };
}

export default function DrivingLogTable({ entries, onChange }: Props) {
  const addRow = () => {
    onChange([...entries, newEntry()]);
  };

  const deleteRow = (id: string) => {
    onChange(entries.filter((e) => e.id !== id));
  };

  const updateField = (id: string, field: keyof DrivingLogEntry, value: string | number) => {
    onChange(
      entries.map((e) => {
        if (e.id !== id) return e;
        const updated = { ...e, [field]: value };
        // 주행거리 변경시 유류비 자동계산
        if (field === 'distanceKm') {
          updated.fuel = calcFuel(Number(value));
        }
        return updated;
      })
    );
  };

  const inputClass =
    'w-full px-2 py-1.5 text-sm bg-transparent border border-slate-200 dark:border-slate-700 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500';
  const numInputClass = inputClass + ' text-right';

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
      <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold">운행일지 입력</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            주행거리 입력 시 유류비(km x 170원) 자동 계산
          </p>
        </div>
        <button
          onClick={addRow}
          className="px-3 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-1"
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
              <th className="px-2 py-2.5 text-left font-medium w-[100px]">출발지</th>
              <th className="px-2 py-2.5 text-left font-medium w-[100px]">도착지</th>
              <th className="px-2 py-2.5 text-right font-medium w-[80px]">거리(km)</th>
              <th className="px-2 py-2.5 text-right font-medium w-[80px]">인원</th>
              <th className="px-2 py-2.5 text-right font-medium w-[100px]">식대</th>
              <th className="px-2 py-2.5 text-right font-medium w-[100px]">유류비</th>
              <th className="px-2 py-2.5 text-right font-medium w-[90px]">통행료</th>
              <th className="px-2 py-2.5 text-right font-medium w-[90px]">주차비</th>
              <th className="px-2 py-2.5 text-left font-medium w-[120px]">비고</th>
              <th className="px-2 py-2.5 w-[40px]"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {entries.length === 0 ? (
              <tr>
                <td colSpan={11} className="text-center py-8 text-slate-400 dark:text-slate-500">
                  &ldquo;행 추가&rdquo; 버튼을 눌러 운행일지를 입력하세요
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
                      type="text"
                      value={entry.from}
                      onChange={(e) => updateField(entry.id, 'from', e.target.value)}
                      placeholder="출발지"
                      className={inputClass}
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      type="text"
                      value={entry.to}
                      onChange={(e) => updateField(entry.id, 'to', e.target.value)}
                      placeholder="도착지"
                      className={inputClass}
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      type="number"
                      value={entry.distanceKm || ''}
                      onChange={(e) => updateField(entry.id, 'distanceKm', Number(e.target.value))}
                      placeholder="0"
                      min="0"
                      step="0.1"
                      className={numInputClass}
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      type="number"
                      value={entry.people || ''}
                      onChange={(e) => updateField(entry.id, 'people', Number(e.target.value))}
                      placeholder="1"
                      min="1"
                      className={numInputClass}
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      type="number"
                      value={entry.meal || ''}
                      onChange={(e) => updateField(entry.id, 'meal', Number(e.target.value))}
                      placeholder="0"
                      min="0"
                      step="1000"
                      className={numInputClass}
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      type="number"
                      value={entry.fuel || ''}
                      readOnly
                      className={numInputClass + ' bg-slate-50 dark:bg-slate-800/50 text-slate-500 cursor-not-allowed'}
                      title="주행거리에 따라 자동 계산됩니다 (km × 170원)"
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      type="number"
                      value={entry.toll || ''}
                      onChange={(e) => updateField(entry.id, 'toll', Number(e.target.value))}
                      placeholder="0"
                      min="0"
                      className={numInputClass}
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      type="number"
                      value={entry.parking || ''}
                      onChange={(e) => updateField(entry.id, 'parking', Number(e.target.value))}
                      placeholder="0"
                      min="0"
                      className={numInputClass}
                    />
                  </td>
                  <td className="px-1 py-1">
                    <input
                      type="text"
                      value={entry.note}
                      onChange={(e) => updateField(entry.id, 'note', e.target.value)}
                      placeholder="비고"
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
                <td colSpan={3} className="px-2 py-2 text-right">합계</td>
                <td className="px-2 py-2 text-right">
                  {entries.reduce((s, e) => s + e.distanceKm, 0).toLocaleString()} km
                </td>
                <td className="px-2 py-2"></td>
                <td className="px-2 py-2 text-right">
                  {entries.reduce((s, e) => s + e.meal, 0).toLocaleString()}
                </td>
                <td className="px-2 py-2 text-right">
                  {entries.reduce((s, e) => s + e.fuel, 0).toLocaleString()}
                </td>
                <td className="px-2 py-2 text-right">
                  {entries.reduce((s, e) => s + e.toll, 0).toLocaleString()}
                </td>
                <td className="px-2 py-2 text-right">
                  {entries.reduce((s, e) => s + e.parking, 0).toLocaleString()}
                </td>
                <td colSpan={2}></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
