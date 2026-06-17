import React from 'react';
import { Award, Calendar, CheckSquare, Clock, Heart, BookOpen, User, Flame, TrendingUp } from 'lucide-react';
import { LessonNote, Assignment, PracticeLog, PracticePlan, StudentInfo } from '../types';

interface ParentViewProps {
  currentStudentId: string;
  students: StudentInfo[];
  lessonNotes: LessonNote[];
  assignments: Assignment[];
  practiceLogs: PracticeLog[];
  practicePlans: PracticePlan[];
}

export default function ParentView({
  currentStudentId,
  students,
  lessonNotes,
  assignments,
  practiceLogs,
  practicePlans
}: ParentViewProps) {
  const currentStudent = students.find(s => s.id === currentStudentId);
  const studentNotes = lessonNotes.filter(n => n.studentId === currentStudentId);
  const studentAssignments = assignments.filter(a => a.studentId === currentStudentId);
  const studentLogs = practiceLogs.filter(l => l.studentId === currentStudentId);
  const activePlan = practicePlans.find(p => p.studentId === currentStudentId);

  // 1. 최근 레슨 내용
  const latestNote = studentNotes[0];

  // 2. 현재 과제 현황 및 달성 비율
  const totalAssigns = studentAssignments.length;
  const completedAssigns = studentAssignments.filter(a => a.isCompleted).length;
  const progressRate = totalAssigns > 0 ? Math.round((completedAssigns / totalAssigns) * 100) : 0;

  // 3. 총 연습시간 및 주간 연습시간 (오늘 2026-06-16 기준 최근 7일)
  const todayStr = '2026-06-16';
  const today = new Date(todayStr);

  const totalMinutes = studentLogs.reduce((acc, curr) => acc + curr.durationMinutes, 0);
  const totalHours = Math.floor(totalMinutes / 60);

  const past7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    return d.toISOString().split('T')[0];
  });
  
  const weeklyMinutes = studentLogs
    .filter(log => past7Days.includes(log.date))
    .reduce((acc, curr) => acc + curr.durationMinutes, 0);
  const weeklyHours = Math.floor(weeklyMinutes / 60);
  const weeklyRemainingMinutes =  weeklyMinutes % 60;

  // 4. 연속 수련 스트릭 기수
  let currentStreak = 0;
  const dailyMinutesMap = studentLogs.reduce((acc, log) => {
    acc[log.date] = (acc[log.date] || 0) + log.durationMinutes;
    return acc;
  }, {} as { [key: string]: number });

  let checkDate = new Date(today);
  while (true) {
    const dateStr = checkDate.toISOString().split('T')[0];
    if (dailyMinutesMap[dateStr] && dailyMinutesMap[dateStr] > 0) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return (
    <div className="space-y-4 animate-fade-in" id="parent-view-tab">
      {/* 웰컴 학부모 인사 배너 */}
      <div className="p-4 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-xl text-white shadow-xs border border-white/5" id="parent-hero-banner">
        <div className="flex items-center space-x-1 text-[10px] font-bold text-brand-gold bg-brand-gold/10 px-2.5 py-0.5 rounded-full w-max mb-2">
          <Heart className="w-3 h-3 fill-brand-gold" />
          <span>Parent Portal (학부모 안심 전송 뷰)</span>
        </div>
        <h1 className="text-lg font-extrabold tracking-tight">안녕하세요, {currentStudent ? currentStudent.name : 'Harry'} 학부모님!</h1>
        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
          이 공간은 읽기 전용 대시보드이며, 자녀인 {currentStudent ? currentStudent.name : 'Harry'} 학생의 체계적 클라리넷 입시 실태, 연습 트렌드, 레슨 지침을 명확히 리얼타임 안심 모니터링할 수 있도록 특화 조율되었습니다.
        </p>
      </div>

      {/* 핵심 3대 지표 그리드 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3" id="parent-summary-metrics">
        {/* 과제 현황 비율 */}
        <div className="hd-card flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">자녀 과제 성장 상태</span>
            <CheckSquare className="w-3.5 h-3.5 text-brand-gold" />
          </div>
          <div className="mt-2.5 space-y-2">
            <div className="flex items-baseline space-x-1.5">
              <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{progressRate}%</span>
              <span className="text-[10px] text-slate-500 font-mono">({completedAssigns}/{totalAssigns} 완료)</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-brand-gold h-full rounded-full" style={{ width: `${progressRate}%` }} />
            </div>
          </div>
        </div>

        {/* 주간 훈련 시간 */}
        <div className="hd-card flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">최근 7일 수련 시간</span>
            <Clock className="w-3.5 h-3.5 text-indigo-500" />
          </div>
          <div className="mt-2.5">
            <span className="text-2xl font-black text-slate-900 dark:text-white font-mono">{weeklyHours}</span>
            <span className="text-xs font-bold text-slate-500 mr-1.5">시간</span>
            <span className="text-xl font-black text-slate-900 dark:text-white font-mono">{weeklyRemainingMinutes}</span>
            <span className="text-[10px] font-bold text-slate-400">분</span>
            <p className="text-[9px] text-slate-400 mt-0.5">자녀의 총 누적 연습량: {totalHours}시간</p>
          </div>
        </div>

        {/* 연속 습관 및 스트릭 */}
        <div className="hd-card flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider font-sans">연속 연습 습관 지수</span>
            <Flame className="w-3.5 h-3.5 text-rose-500" />
          </div>
          <div className="mt-2.5">
            <div className="flex items-baseline space-x-1">
              <span className="text-2xl font-black text-slate-900 dark:text-white font-mono">{currentStreak}</span>
              <span className="text-xs font-bold text-slate-550">일째 자발적 질주 중</span>
            </div>
            <p className="text-[9px] text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-1.5 py-0.5 rounded-sm mt-0.5 w-max font-semibold">클라리넷 전공 정기 성실군</p>
          </div>
        </div>
      </div>

      {/* 리얼타임 레슨 노트 및 선생님 피드백 통합 요약 (2분할) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" id="parent-view-details">
        {/* 1. 최근 레슨 피드백 (읽기전용) */}
        <div className="hd-card flex flex-col" id="parent-lesson-notes-box">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center justify-between">
            <div className="flex items-center space-x-1.5">
              <BookOpen className="w-4 h-4 text-slate-600 dark:text-slate-350" />
              <h2 className="font-bold text-slate-900 dark:text-white text-xs">최근 정식 레슨 내용 ({latestNote ? latestNote.lessonDate : '없음'})</h2>
            </div>
          </div>

          <div className="mt-3 space-y-3 flex-1">
            {latestNote ? (
              <div className="space-y-3 font-sans">
                <div className="p-3 bg-slate-50 dark:bg-slate-900/40 rounded-lg">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">오늘의 레슨 곡 및 요점</span>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap font-medium">
                    {latestNote.content}
                  </p>
                </div>

                {latestNote.improvements && (
                  <div className="p-3 bg-rose-50/20 dark:bg-rose-950/10 border border-rose-100/10 rounded-lg">
                    <span className="text-[10px] font-bold text-rose-550 block mb-1 font-bold">집중 개선 요구사항</span>
                    <p className="text-xs text-slate-705 dark:text-slate-300 leading-relaxed whitespace-pre-wrap italic">
                      {latestNote.improvements}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-10 text-center">자녀에게 등록된 최근 정식 레슨 노트가 없습니다.</p>
            )}
          </div>
        </div>

        {/* 2. 과제 리스트 및 피드백 (읽기전용) */}
        <div className="hd-card flex flex-col" id="parent-assignments-box">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-2">
            <h2 className="font-bold text-slate-900 dark:text-white flex items-center space-x-1.5 text-xs">
              <Award className="w-4 h-4 text-brand-gold" />
              <span>현재 배부된 과제와 이행 속도</span>
            </h2>
          </div>

          <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800/40 overflow-y-auto max-h-[220px] flex-1 pr-1" id="parent-assignments-list">
            {studentAssignments.length > 0 ? (
              studentAssignments.map((a) => (
                <div key={a.id} className="py-2.5 flex items-start justify-between gap-3 font-sans">
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-1.5">
                      <span className={`text-[8px] font-bold px-1 rounded-sm ${
                        a.priority === 'high' ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300' : 'bg-slate-150 text-slate-500'
                      }`}>
                        {a.priority === 'high' ? '보완급선' : '일반'}
                      </span>
                      <h4 className="text-xs font-bold text-slate-950 dark:text-white inline-block">{a.title}</h4>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed max-w-sm">{a.description}</p>
                  </div>

                  {a.isCompleted ? (
                    <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/15 px-1.5 py-0.5 rounded flex-shrink-0">
                      연습 완료 ✓
                    </span>
                  ) : (
                    <span className="text-[9px] font-bold text-slate-400 bg-slate-50 dark:bg-slate-900 px-1.5 py-0.5 rounded flex-shrink-0">
                      진행 중
                    </span>
                  )}
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 py-10 text-center">자녀에게 배부된 과제물이 아직 존재하지 않습니다.</p>
            )}
          </div>
        </div>
      </div>

      {/* 연습 플래너 확인 (읽기전용 한눈에 요약) */}
      <div className="hd-card" id="parent-planner-box">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">
          <h2 className="font-bold text-slate-900 dark:text-white flex items-center space-x-1.5 text-xs">
            <TrendingUp className="w-4 h-4 text-brand-gold" />
            <span>최근 자녀 연습 실천 계획서 검토 상태</span>
          </h2>
        </div>

        {activePlan ? (
          <div className="font-sans">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2 bg-slate-50 dark:bg-slate-900 rounded-lg mb-3 text-xs">
              <div>
                <span className="font-semibold text-slate-500">계획 기간: </span>
                <span className="font-bold text-slate-800 dark:text-slate-205 font-mono">{activePlan.lessonDate} ➔ {activePlan.nextLessonDate}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-500">계획서 검토 승인 상태: </span>
                <span className={`font-bold ml-1 ${
                  activePlan.status === 'approved' ? 'text-emerald-600 font-extrabold' : 'text-amber-500'
                }`}>
                  {activePlan.status === 'approved' ? '최종 승인 완료 (열심히 연습 중)' : '선생님과 피드백 피칭 조율 중'}
                </span>
              </div>
            </div>

            {activePlan.comment && (
              <div className="p-3 bg-amber-50/10 dark:bg-amber-950/10 border border-brand-gold/10 rounded-lg text-xs">
                <span className="font-black text-brand-gold block font-sans mb-1">■ Claking 선생님 종합 피드백</span>
                <p className="text-slate-700 dark:text-slate-300 italic">"{activePlan.comment}"</p>
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-slate-400 py-6 text-center">아직 셋업된 연습 하프타임 계획서가 존재하지 않습니다.</p>
        )}
      </div>
    </div>
  );
}
