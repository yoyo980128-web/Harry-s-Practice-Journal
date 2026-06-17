import React from 'react';
import { Award, Calendar, CheckSquare, Clock, BookOpen } from 'lucide-react';
import { LessonNote, Assignment, PracticeLog, PracticePlan, StudentInfo } from '../types';

interface DashboardProps {
  currentStudentId: string;
  studentName: string;
  lessonNotes: LessonNote[];
  assignments: Assignment[];
  practiceLogs: PracticeLog[];
  practicePlans: PracticePlan[];
  role: 'teacher' | 'student' | 'parent';
  students?: StudentInfo[];
}

export default function Dashboard({
  currentStudentId,
  studentName,
  lessonNotes,
  assignments,
  practiceLogs,
  practicePlans,
  role,
  students = []
}: DashboardProps) {
  // 오늘 날짜 기준 (시스템 기본 2026-06-16)
  const todayStr = '2026-06-16';
  const today = new Date(todayStr);

  const studentNotes = lessonNotes.filter(n => n.studentId === currentStudentId);
  const studentAssignments = assignments.filter(a => a.studentId === currentStudentId);
  const studentLogs = practiceLogs.filter(l => l.studentId === currentStudentId);
  const activePlan = practicePlans.find(p => p.studentId === currentStudentId && p.status === 'approved') ||
                     practicePlans.find(p => p.studentId === currentStudentId);

  // 현재 활성화된 학생 디테일
  const activeStudentDeet = students.find(s => s.id === currentStudentId);

  // 1. 다음 레슨 날짜 및 D-Day 구하기
  const latestNote = studentNotes[0]; // 이미 날짜 내림차순 정렬되어 있다고 가정
  const nextLessonDateStr = latestNote ? latestNote.nextLessonDate : '2026-06-24';
  const nextLessonDate = new Date(nextLessonDateStr);
  
  const diffTime = nextLessonDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  let dDayText = '';
  if (diffDays === 0) {
    dDayText = 'D-Day (오늘 레슨일)';
  } else if (diffDays > 0) {
    dDayText = `D-${diffDays}`;
  } else {
    dDayText = `D+${Math.abs(diffDays)} (레슨일 지남)`;
  }

  // 2. 과제 진행률
  const totalAssigns = studentAssignments.length;
  const completedAssigns = studentAssignments.filter(a => a.isCompleted).length;
  const assignmentRate = totalAssigns > 0 ? Math.round((completedAssigns / totalAssigns) * 100) : 0;

  // 3. 이번 주 총 연습시간
  // 6월 10일 ~ 6월 16일 (최근 7일) 연습 시간
  const past7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    return d.toISOString().split('T')[0];
  });
  
  const weeklyLessonMinutes = studentLogs
    .filter(log => past7Days.includes(log.date))
    .reduce((acc, curr) => acc + curr.durationMinutes, 0);

  // 4. 이번 주 목표 (혹은 최신 플랜 목표 요약)
  const todayPlan = activePlan?.dailyPlans.find(p => p.date === todayStr);

  return (
    <div className="space-y-5 animate-fade-in" id="dashboard-tab">
      {/* 웰컴 인사 히어로 */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between p-5 bg-slate-900 dark:bg-slate-950 rounded-xl text-white shadow-sm border border-slate-850" id="welcome-banner">
        <div className="space-y-1">
          <div className="flex items-center space-x-1.5 text-xs font-semibold text-brand-gold bg-brand-gold/10 px-2 py-0.5 rounded-md w-max border border-brand-gold/25">
            <span>Clarinet 입시 전공 다이어리</span>
          </div>
          <h1 className="text-xl font-extrabold tracking-tight">수고하십니다, {role === 'teacher' ? 'Claking 선생님' : role === 'student' ? `${studentName} 학생` : `${studentName} 학부모님`}!</h1>
          <p className="text-xs text-slate-400">오늘의 연습 진행 상황을 점검하고 체계적으로 클라리넷 입시 실력을 끌어올려 보세요.</p>
        </div>
        <div className="mt-3 md:mt-0 flex items-center space-x-2.5 bg-white/5 px-3.5 py-2.5 rounded-lg border border-white/10" id="current-status-preview">
          <Clock className="w-4 h-4 text-brand-gold" />
          <div>
            <div className="text-[10px] text-slate-450 uppercase font-bold tracking-wider">오늘 날짜</div>
            <div className="text-xs font-semibold tracking-wide">2026년 6월 16일</div>
          </div>
        </div>
      </div>

      {/* 대시보드 뱃지 그리드 - High Density 통계형 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="stats-grid">
        {/* 디데이 */}
        <div className="hd-card" id="card-dday">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-450">다음 레슨 날짜</span>
            <span className="hd-badge hd-status-review font-mono">D-7 남아있음</span>
          </div>
          <div className="mt-2.5 space-y-0.5">
            <div className="text-2xl font-extrabold text-slate-950 dark:text-white tracking-tight">{nextLessonDateStr}</div>
            <p className="text-[11px] text-brand-gold font-bold">{dDayText}</p>
          </div>
        </div>

        {/* 과제 진행율 */}
        <div className="hd-card" id="card-assignments">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-450">이번 주 과제 수</span>
            <span className="hd-badge hd-status-approved">{completedAssigns} / {totalAssigns} 완료</span>
          </div>
          <div className="mt-2.5 space-y-2">
            <div className="flex items-baseline space-x-1.5">
              <span className="text-2xl font-extrabold text-slate-950 dark:text-white tracking-tight">{assignmentRate}%</span>
              <span className="text-[11px] text-slate-505 dark:text-slate-400 font-medium">달성 완료</span>
            </div>
            {/* 프로그레스 바 */}
            <div className="w-full bg-slate-150 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-brand-gold h-full rounded-full transition-all duration-300" 
                style={{ width: `${assignmentRate}%` }}
              />
            </div>
          </div>
        </div>

        {/* 주간 연습 시간 */}
        <div className="hd-card" id="card-weekly-time">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-450">누적 연습시간</span>
            <span className="hd-badge hd-status-draft">지난주 대비 +12%</span>
          </div>
          <div className="mt-2.5 space-y-0.5">
            <div className="text-2xl font-extrabold text-slate-950 dark:text-white tracking-tight">
              {Math.floor(weeklyLessonMinutes / 60)}시간 {weeklyLessonMinutes % 60}분
            </div>
            <p className="text-[11px] text-slate-450 font-medium select-none">
              평균 일일 {Math.round(weeklyLessonMinutes / 7)}분 페이스 유지
            </p>
          </div>
        </div>

        {/* 입시 학교 & 전공 */}
        <div className="hd-card" id="card-school-target">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-450">지향 타겟 대학</span>
            <span className="hd-badge hd-status-approved" style={{ backgroundColor: '#D1FAE5', color: '#059669' }}>높음</span>
          </div>
          <div className="mt-2.5 space-y-0.5">
            <div className="text-base font-extrabold text-slate-950 dark:text-white tracking-tight line-clamp-1">
              {activeStudentDeet?.targetSchool || '서울대학교 음악대학'}
            </div>
            <p className="text-[11px] text-brand-gold font-bold">클라리넷(기악과) 실기 전공</p>
          </div>
        </div>
      </div>

      {/* 하단 그리드 (목표 & 최신 레슨 요약) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5" id="dashboard-detail-grid">
        {/* 이번주 목표 */}
        <div className="lg:col-span-1 hd-card flex flex-col space-y-3.5" id="weekly-goal-card">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-2 flex.items-center justify-between">
            <div className="flex items-center space-x-1.5">
              <Award className="w-4 h-4 text-brand-gold" />
              <h2 className="font-bold text-sm text-slate-900 dark:text-white">주간 연습 플래너 요약</h2>
            </div>
            <span className="hd-badge hd-status-review">검토 완료</span>
          </div>
          <div className="flex-1 bg-amber-50/20 dark:bg-amber-950/10 p-3.5 rounded-lg border border-brand-gold/15 space-y-3.5" id="goal-container">
            <div>
              <div className="text-[10px] font-bold text-brand-gold uppercase tracking-wider mb-1">핵심 과제 & 아티큘레이션</div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                모차르트 협주곡 전 악장 템포 드라이브를 위한 손가락 여분 해소 및 롱톤 호흡 지지점 훈련 유지.
              </p>
            </div>
            <div className="pt-2.5 border-t border-slate-200/40 dark:border-slate-700/40">
              <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">오늘 제출된 하루 계획 테크닉</div>
              {todayPlan ? (
                <p className="text-xs text-slate-650 dark:text-slate-400 italic font-mono">" {todayPlan.tasks} "</p>
              ) : (
                <p className="text-xs text-slate-400 italic">오늘 제출된 공식 계획이 없습니다.</p>
              )}
            </div>
          </div>
        </div>

        {/* 최근 레슨 요약 */}
        <div className="lg:col-span-2 hd-card flex flex-col" id="lesson-summary-card">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center justify-between">
            <div className="flex items-center space-x-1.5">
              <BookOpen className="w-4 h-4 text-brand-gold" />
              <h2 className="font-bold text-sm text-slate-900 dark:text-white">최근 피드백 & 레슨 개선 요약</h2>
            </div>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono bg-slate-100 dark:bg-slate-700/60 px-2 py-0.5 rounded">최종 레슨: {latestNote ? latestNote.lessonDate : '06/17'}</span>
          </div>
          
          <div className="flex-1 mt-3 space-y-3" id="lesson-summary-content">
            {latestNote ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 bg-slate-50 dark:bg-slate-900/40 rounded-lg border border-slate-200/40 dark:border-slate-700/25" id="latest-content-box">
                  <h3 className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">핵심 레슨 내용</h3>
                  <p className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">{latestNote.content}</p>
                </div>
                <div className="p-3.5 bg-rose-50/20 dark:bg-rose-950/10 rounded-lg border border-rose-100/20 dark:border-rose-900/10" id="latest-improvements-box">
                  <h3 className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase mb-1 font-sans">지적 및 필수 교정 권고</h3>
                  <p className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">{latestNote.improvements}</p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 leading-relaxed">
                전반적으로 호흡의 압력은 좋아졌으나 고음역대에서 턱에 힘이 들어가는 고질적인 습관이 다시 보임. 롱톤 시 오프닝을 더 확보할 것. 모차르트 2악장은 칸타빌레 느낌을 더 살려야 함.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
