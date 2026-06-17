import React, { useState } from 'react';
import { BookOpen, Calendar, Clock, Smile, Save, HelpCircle, Plus, X } from 'lucide-react';
import { PracticeLog, StudentInfo } from '../types';

interface PracticeLogProps {
  currentStudentId: string;
  students: StudentInfo[];
  practiceLogs: PracticeLog[];
  onAddLog: (log: Omit<PracticeLog, 'id' | 'createdAt'>) => void;
  role: 'teacher' | 'student' | 'parent';
}

export default function PracticeLogView({
  currentStudentId,
  students,
  practiceLogs,
  onAddLog,
  role
}: PracticeLogProps) {
  const isStudent = role === 'student';
  const currentStudent = students.find(s => s.id === currentStudentId);
  const studentLogs = practiceLogs.filter(log => log.studentId === currentStudentId);

  // 작성 상태
  const [isAdding, setIsAdding] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [durationMinutes, setDurationMinutes] = useState<number>(90);
  const [content, setContent] = useState('');
  const [feeling, setFeeling] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (durationMinutes <= 0) {
      alert('연습 시간은 1분 이상이어야 합니다.');
      return;
    }
    if (!content.trim() || !feeling.trim()) {
      alert('연습 내용과 느낀 점을 상세히 기록해 주셔야 저장이 가능합니다.');
      return;
    }

    onAddLog({
      studentId: currentStudentId,
      date,
      durationMinutes: Number(durationMinutes),
      content,
      feeling
    });

    // 폼 초기화
    setDate(new Date().toISOString().split('T')[0]);
    setDurationMinutes(90);
    setContent('');
    setFeeling('');
    setIsAdding(false);
    alert('오늘의 연습일지가 성공적으로 보존되었습니다!');
  };

  return (
    <div className="space-y-4 animate-fade-in" id="practice-log-tab">
      {/* 타이틀 헤더 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-1">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-brand-gold" />
            <span>Practice Log (연습일지 기록)</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {currentStudent ? `${currentStudent.name} 학생의 매일 연습량과 자발적 회고 다이어리입니다.` : '로딩 중...'}
          </p>
        </div>

        {isStudent && !isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center space-x-1.5 bg-brand-blue dark:bg-slate-700 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl font-medium text-xs transition duration-150 shadow-xs"
            id="btn-add-log"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>오늘 연습일지 쓰기</span>
          </button>
        )}
      </div>

      {/* 신규 작성 폼 (학생 전용) */}
      {isStudent && isAdding && (
        <form 
          onSubmit={handleSubmit}
          className="hd-card space-y-3.5 animate-fade-in"
          id="practice-log-form"
        >
          <div className="border-b border-slate-100 dark:border-slate-700 pb-2 flex items-center justify-between">
            <h2 className="font-bold text-slate-900 dark:text-white text-sm">연습 회고록 기재</h2>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">연습 날짜</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">연습 시간 (분 단위) *</label>
              <div className="relative">
                <input
                  type="number"
                  min={1}
                  required
                  value={durationMinutes || ''}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  placeholder="예: 90"
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 pr-10 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold font-mono font-bold"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">분 동안</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">구체적인 실습 및 연습 내용 *</label>
            <textarea
              required
              rows={2}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="예: 클라리넷 저음부 F 스케일 피칭 교정훈련 20분 지행 후, 모차르트 전반부 템포 110으로 메트로늄 연습함."
              className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 font-sans">연습 소감 및 오늘 느낀 점 *</label>
            <textarea
              required
              rows={2}
              value={feeling}
              onChange={(e) => setFeeling(e.target.value)}
              placeholder="예: 텅잉을 할 때 나도 모르게 리드를 짓누르고 있었던 점을 발견했다. 가벼운 터치가 훨씬 맑은 아티큘레이션을 만듦을 몸소 깨달음."
              className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold leading-relaxed"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100 dark:border-slate-700/85">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition"
            >
              취소
            </button>
            <button
              type="submit"
              className="flex items-center space-x-1.5 bg-brand-gold hover:bg-amber-600 text-white px-4 py-1.5 rounded-lg font-medium text-xs transition shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>연습일지 전송완료</span>
            </button>
          </div>
        </form>
      )}

      {/* 역대 연습 일지 목록 (모든 유저 조회) */}
      <div className="space-y-4" id="practice-logs-container">
        {studentLogs.length > 0 ? (
          studentLogs.map((log) => (
            <div
              key={log.id}
              className="hd-card flex flex-col space-y-3"
              id={`log-card-${log.id}`}
            >
              {/* 메타정보 바 */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 dark:border-slate-800 pb-2 gap-2">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-950/30 text-brand-gold flex items-center justify-center">
                    <Calendar className="w-4 h-4 text-brand-gold" />
                  </div>
                  <div>
                    <h3 className="text-xs font-extrabold text-slate-950 dark:text-white">연습 날짜: {log.date}</h3>
                    <p className="text-[10px] text-slate-450 font-mono">기록 시각: {new Date(log.createdAt).toLocaleString('ko-KR')}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-1.5 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 rounded-lg w-max border border-slate-100 dark:border-slate-700/50">
                  <Clock className="w-3.5 h-3.5 text-slate-450" />
                  <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 font-mono">연습 시간:</span>
                  <span className="text-[10px] font-extrabold text-brand-gold font-mono">{log.durationMinutes}분</span>
                </div>
              </div>

              {/* 로그 바디 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1 bg-slate-50/50 dark:bg-slate-900/10 p-3 rounded-lg border border-slate-100 dark:border-slate-750/30">
                  <h4 className="text-[10px] font-bold text-slate-450 uppercase tracking-wider flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>실제 집중 연습 내용</span>
                  </h4>
                  <p className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {log.content}
                  </p>
                </div>

                <div className="space-y-1 bg-amber-50/10 dark:bg-amber-950/5 p-3 rounded-lg border border-brand-gold/10">
                  <h4 className="text-[10px] font-bold text-brand-gold uppercase tracking-wider flex items-center gap-1 font-sans">
                    <Smile className="w-3 h-3" />
                    <span>훈련 평가 및 느낀 점 (Self-Reflection)</span>
                  </h4>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic whitespace-pre-wrap">
                    "{log.feeling}"
                  </p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="hd-card py-10 text-center text-slate-400 space-y-1.5">
            <HelpCircle className="w-9 h-9 mx-auto stroke-1" />
            <h3 className="font-bold text-slate-600 dark:text-slate-305 text-sm">표시할 연습일지 기록이 없습니다</h3>
            <p className="text-xs">학생이 연습을 완료한 후, 일지를 기록하면 타 역할도 자동으로 리얼타임 확인 가능합니다.</p>
          </div>
        )}
      </div>
    </div>
  );
}
