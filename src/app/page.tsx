'use client';

import { useState, useCallback } from 'react';
import Header from '@/components/Header';
import DrivingLogTable from '@/components/DrivingLogTable';
import ReceiptTable from '@/components/ReceiptTable';
import VerificationDashboard from '@/components/VerificationDashboard';
import { DrivingLogEntry, ReceiptEntry, VerificationResult, VerificationSummary } from '@/lib/types';
import { runVerification } from '@/lib/verification';

type TabId = 'input' | 'result';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>('input');
  const [logs, setLogs] = useState<DrivingLogEntry[]>([]);
  const [receipts, setReceipts] = useState<ReceiptEntry[]>([]);
  const [results, setResults] = useState<VerificationResult[]>([]);
  const [summary, setSummary] = useState<VerificationSummary | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerify = useCallback(() => {
    if (logs.length === 0 && receipts.length === 0) {
      alert('운행일지 또는 영수증을 먼저 입력해주세요.');
      return;
    }

    setIsVerifying(true);

    // 약간의 딜레이로 UI 피드백
    setTimeout(() => {
      const { results: vResults, summary: vSummary } = runVerification(logs, receipts);
      setResults(vResults);
      setSummary(vSummary);
      setActiveTab('result');
      setIsVerifying(false);
    }, 300);
  }, [logs, receipts]);

  const handleReset = useCallback(() => {
    if (!confirm('모든 데이터를 초기화하시겠습니까?')) return;
    setLogs([]);
    setReceipts([]);
    setResults([]);
    setSummary(null);
    setActiveTab('input');
  }, []);

  const handleLoadSample = useCallback(() => {
    const sampleLogs: DrivingLogEntry[] = [
      {
        id: 'sl-1',
        date: '2025-03-03',
        from: '화성공장',
        to: '판교본사',
        distanceKm: 45,
        people: 2,
        meal: 30000,
        fuel: 7650,
        toll: 3200,
        parking: 0,
        note: '',
      },
      {
        id: 'sl-2',
        date: '2025-03-05',
        from: '판교본사',
        to: '강남거래처',
        distanceKm: 15,
        people: 1,
        meal: 15000,
        fuel: 2550,
        toll: 0,
        parking: 5000,
        note: '',
      },
      {
        id: 'sl-3',
        date: '2025-03-07',
        from: '판교본사',
        to: '성수거래처',
        distanceKm: 0,
        people: 1,
        meal: 0,
        fuel: 0,
        toll: 0,
        parking: 0,
        note: '택시',
      },
      {
        id: 'sl-4',
        date: '2025-03-10',
        from: '화성공장',
        to: '인천공장',
        distanceKm: 60,
        people: 3,
        meal: 42000,
        fuel: 10200,
        toll: 4800,
        parking: 3000,
        note: '',
      },
      {
        id: 'sl-5',
        date: '2025-03-12',
        from: '판교본사',
        to: '여의도',
        distanceKm: 20,
        people: 1,
        meal: 15000,
        fuel: 3400,
        toll: 0,
        parking: 0,
        note: '',
      },
    ];

    // sl-3 택시비: 비고에 택시 있으나 금액은 식대가 아닌 경우를 시뮬레이션
    // 블루파트너스 합산용으로 비고에 택시 추가

    const sampleReceipts: ReceiptEntry[] = [
      {
        id: 'sr-1',
        date: '2025-03-03',
        amount: 32000,
        storeName: '한우명가',
        cardName: '법인카드',
        time: '12:30',
      },
      {
        id: 'sr-2',
        date: '2025-03-03',
        amount: 7650,
        storeName: 'GS칼텍스 화성주유소',
        cardName: '법인카드',
        time: '09:15',
      },
      {
        id: 'sr-3',
        date: '2025-03-03',
        amount: 3200,
        storeName: '한국도로공사',
        cardName: '법인카드',
        time: '09:45',
      },
      {
        id: 'sr-4',
        date: '2025-03-05',
        amount: 18000,
        storeName: '송탄부대찌개',
        cardName: '법인카드',
        time: '12:10',
      },
      {
        id: 'sr-5',
        date: '2025-03-05',
        amount: 2550,
        storeName: 'SK에너지 판교주유소',
        cardName: '법인카드',
        time: '08:30',
      },
      {
        id: 'sr-6',
        date: '2025-03-05',
        amount: 5000,
        storeName: '판교테크노밸리 주차장',
        cardName: '법인카드',
        time: '14:00',
      },
      {
        id: 'sr-7',
        date: '2025-03-07',
        amount: 8500,
        storeName: '블루파트너스',
        cardName: '법인카드',
        time: '09:00',
      },
      {
        id: 'sr-8',
        date: '2025-03-07',
        amount: 9200,
        storeName: '블루파트너스',
        cardName: '법인카드',
        time: '18:00',
      },
      {
        id: 'sr-9',
        date: '2025-03-10',
        amount: 42000,
        storeName: '부산갈비',
        cardName: '법인카드',
        time: '12:00',
      },
      {
        id: 'sr-10',
        date: '2025-03-10',
        amount: 10200,
        storeName: 'GS칼텍스 화성주유소',
        cardName: '법인카드',
        time: '08:20',
      },
      {
        id: 'sr-11',
        date: '2025-03-10',
        amount: 4800,
        storeName: '한국도로공사',
        cardName: '법인카드',
        time: '08:50',
      },
      {
        id: 'sr-12',
        date: '2025-03-10',
        amount: 3000,
        storeName: '인천공장 주차장',
        cardName: '법인카드',
        time: '13:00',
      },
      {
        id: 'sr-13',
        date: '2025-03-12',
        amount: 3400,
        storeName: 'SK에너지 판교주유소',
        cardName: '법인카드',
        time: '08:00',
      },
      // 매칭 불가 영수증 (운행일지에 없는 날)
      {
        id: 'sr-14',
        date: '2025-03-14',
        amount: 12000,
        storeName: '스타벅스 판교점',
        cardName: '법인카드',
        time: '15:00',
      },
    ];

    setLogs(sampleLogs);
    setReceipts(sampleReceipts);
    setResults([]);
    setSummary(null);
    setActiveTab('input');
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 space-y-6">
        {/* 탭 + 액션 버튼 */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('input')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'input'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              데이터 입력
            </button>
            <button
              onClick={() => setActiveTab('result')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'result'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
              disabled={!summary}
            >
              검증 결과
              {summary && (
                <span className="ml-1.5 px-1.5 py-0.5 text-xs rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300">
                  {summary.total}
                </span>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleLoadSample}
              className="px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              샘플 데이터
            </button>
            <button
              onClick={handleReset}
              className="px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-red-600 dark:text-red-400 rounded-lg transition-colors"
            >
              초기화
            </button>
            <button
              onClick={handleVerify}
              disabled={isVerifying}
              className="px-5 py-2 text-sm bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg transition-colors font-medium flex items-center gap-2"
            >
              {isVerifying ? (
                <>
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  검증 중...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  검증 실행
                </>
              )}
            </button>
          </div>
        </div>

        {/* 탭 컨텐츠 */}
        {activeTab === 'input' && (
          <div className="space-y-6">
            <DrivingLogTable entries={logs} onChange={setLogs} />
            <ReceiptTable entries={receipts} onChange={setReceipts} />
          </div>
        )}

        {activeTab === 'result' && summary && (
          <VerificationDashboard
            results={results}
            summary={summary}
            logs={logs}
            receipts={receipts}
          />
        )}

        {activeTab === 'result' && !summary && (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-12 text-center">
            <div className="text-slate-400 dark:text-slate-500 mb-2">
              <svg className="w-12 h-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-slate-500 dark:text-slate-400">
              데이터를 입력한 후 &ldquo;검증 실행&rdquo; 버튼을 눌러주세요
            </p>
          </div>
        )}
      </main>

      {/* 푸터 */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-4 text-center text-xs text-slate-400 dark:text-slate-500">
        COSMAX 회계팀 운행일지 검증 시스템 | 유류비 170원/km, 식대 한도 15,000원/인
      </footer>
    </div>
  );
}
