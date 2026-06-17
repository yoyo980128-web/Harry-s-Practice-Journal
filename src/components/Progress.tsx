import React from 'react';
import { Award, Clock, Flame, Percent, Sparkles, TrendingUp } from 'lucide-react';
import { PracticeLog, Assignment, StudentInfo } from '../types';

interface ProgressProps {
  currentStudentId: string;
  students: StudentInfo[];
  assignments: Assignment[];
  practiceLogs: PracticeLog[];
}

export default function Progress({
  currentStudentId,
  students,
  assignments,
  practiceLogs
}: ProgressProps) {
  const currentStudent = students.find(s => s.id === currentStudentId);
  const studentLogs = practiceLogs.filter(log => log.studentId === currentStudentId);
  const studentAssignments = assignments.filter(a => a.studentId === currentStudentId);

  // 1. 누적 연습시간
  const totalMinutes = studentLogs.reduce((acc, curr) => acc + curr.durationMinutes, 0);
  const totalHours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  // 2. 주간 연습시간 (오늘 2026-06-16 기준 최근 7일)
  const today = new Date('2026-06-16');
  const past7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    return d.toISOString().split('T')[0];
  });
  
  const weeklyMinutes = studentLogs
    .filter(log => past7Days.includes(log.date))
    .reduce((acc, curr) => acc + curr.durationMinutes, 0);
  const weeklyHours = Math.floor(weeklyMinutes / 60);
  const weeklyRemainingMinutes = weeklyMinutes % 60;

  // 3. 과제 완료율
  const totalAssigns = studentAssignments.length;
  const completedAssigns = studentAssignments.filter(a => a.isCompleted).length;
  const assignmentRate = totalAssigns > 0 ? Math.round((completedAssigns / totalAssigns) * 100) : 0;

  // 4. 최근 30일 연습 통계 데이터 연산 (2026-05-18 ~ 2026-06-16)
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (29 - i)); // 과거에서 현재 순으로 나열
    return d.toISOString().split('T')[0];
  });

  const dailyMinutesMap = studentLogs.reduce((acc, log) => {
    acc[log.date] = (acc[log.date] || 0) + log.durationMinutes;
    return acc;
  }, {} as { [key: string]: number });

  // 30일간의 트렌드 목록
  const trendData = last30Days.map(dateStr => {
    const dateObj = new Date(dateStr);
    const label = `${dateObj.getMonth() + 1}/${dateObj.getDate()}`;
    const value = dailyMinutesMap[dateStr] || 0;
    return { date: dateStr, label, value };
  });

  // 최대 연습 시간 계산 (스케일 범위 제어용, 최소 120으로 잡음)
  const maxPracticeValue = Math.max(...trendData.map(d => d.value), 120);

  // 5. 연속 연습 일수 (스팀/스트릭) 계산
  let currentStreak = 0;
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

  // SVG 차트 좌표 산정용 변수
  const chartHeight = 160;
  const chartWidth = 600; // 반응형 width는 외부에서 viewBox로 조절

  return (
    <div className="space-y-4 animate-fade-in" id="progress-tab">
      {/* 타이틀 헤더 */}
      <div className="py-1">
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center space-x-2">
          <TrendingUp className="w-5 h-5 text-brand-gold" />
          <span>Progress & Statistics (입시 성장 통계)</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {currentStudent ? `${currentStudent.name} 학생의 지난 30일간의 연습 축적 데이터 시각화 리포트입니다.` : '로딩 중...'}
        </p>
      </div>

      {/* 종합 성취 스펙트럼 카드 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" id="progress-metrics">
        {/* 누적 연습시간 */}
        <div className="hd-card">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">누적 총 연습량</span>
            <Clock className="w-3.5 h-3.5 text-brand-gold" />
          </div>
          <div className="mt-2.5">
            <span className="text-2xl font-black text-slate-900 dark:text-white font-mono">{totalHours}</span>
            <span className="text-xs font-bold text-slate-500 mr-1.5">시간</span>
            <span className="text-lg font-bold text-slate-900 dark:text-white font-mono">{remainingMinutes}</span>
            <span className="text-[10px] font-bold text-slate-400">분</span>
          </div>
        </div>

        {/* 이번 주 연습시간 */}
        <div className="hd-card">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">이번 주 연습량</span>
            <Clock className="w-3.5 h-3.5 text-indigo-500" />
          </div>
          <div className="mt-2.5">
            <span className="text-2xl font-black text-slate-900 dark:text-white font-mono">{weeklyHours}</span>
            <span className="text-xs font-bold text-slate-500 mr-1.5">시간</span>
            <span className="text-lg font-bold text-slate-900 dark:text-white font-mono">{weeklyRemainingMinutes}</span>
            <span className="text-[10px] font-bold text-slate-400">분</span>
          </div>
        </div>

        {/* 과제 달성 성공율 */}
        <div className="hd-card">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">과제 성공 비중</span>
            <Percent className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <div className="mt-2.5">
            <span className="text-2xl font-black text-slate-900 dark:text-white font-mono">{assignmentRate}</span>
            <span className="text-xs font-bold text-slate-500">% 완료</span>
            <div className="text-[9px] text-slate-405 mt-0.5 font-mono">총 {totalAssigns}개 과제 중 {completedAssigns}개 수행</div>
          </div>
        </div>

        {/* 연속 습관 스트릭 */}
        <div className="hd-card">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">연속 수련 일수</span>
            <Flame className="w-3.5 h-3.5 text-rose-500 fill-rose-500/10" />
          </div>
          <div className="mt-2.5 flex items-baseline space-x-1">
            <span className="text-2xl font-black text-slate-900 dark:text-white font-mono">{currentStreak}</span>
            <span className="text-xs font-bold text-slate-500">일 연속</span>
            {currentStreak > 2 && (
              <span className="text-[9px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/25 px-1 py-0.5 rounded ml-1 animate-pulse flex items-center gap-0.5">
                <Sparkles className="w-2.5 h-2.5" /> 우수!
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 최근 30일 연습 통계 차트 (순수 SVG로 구현한 프리미엄 스텝 바 차트) */}
      <div className="hd-card" id="progress-chart-card">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-2 mb-4 flex items-center justify-between">
          <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
            <TrendingUp className="w-4 h-4 text-brand-gold" />
            <span>최근 30일 일별 연습량 분석 (분 단위)</span>
          </h2>
          <span className="text-[10px] text-slate-400 font-mono">분 단위 누적 추세</span>
        </div>

        {/* SVG 차트 컨테이너 - 모바일에서 좌우 스크롤 가능하게 처리 */}
        <div className="w-full overflow-x-auto select-none font-sans" id="svg-chart-container">
          <div className="min-w-[620px] px-0.5 py-1">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight + 25}`} className="w-full h-auto overflow-visible">
              {/* 가로 보조 격자선 */}
              <line x1="40" y1="20" x2={chartWidth} y2="20" stroke="rgba(148, 163, 184, 0.12)" strokeDasharray="3 3" />
              <line x1="40" y1={chartHeight / 2 + 10} x2={chartWidth} y2={chartHeight / 2 + 10} stroke="rgba(148, 163, 184, 0.12)" strokeDasharray="3 3" />
              <line x1="40" y1={chartHeight} x2={chartWidth} y2={chartHeight} stroke="rgba(148, 163, 184, 0.18)" />

              {/* Y축 범례 라벨 */}
              <text x="30" y="24" className="text-[9px] font-mono fill-slate-400 font-bold" textAnchor="end">{maxPracticeValue}분</text>
              <text x="30" y={chartHeight / 2 + 14} className="text-[9px] font-mono fill-slate-400 font-bold" textAnchor="end">{Math.round(maxPracticeValue / 2)}분</text>
              <text x="30" y={chartHeight + 4} className="text-[9px] font-mono fill-slate-400 font-bold" textAnchor="end">0분</text>

              {/* 막대 및 선 차트 바인딩 */}
              {trendData.map((d, index) => {
                const totalBars = trendData.length;
                const barSpacing = (chartWidth - 50) / totalBars;
                const x = 50 + index * barSpacing;
                
                // 연습시간 비례 높이 연산
                const barHeight = d.value > 0 ? (d.value / maxPracticeValue) * (chartHeight - 30) : 0;
                const y = chartHeight - barHeight;
                const isToday = d.date === '2026-06-16';

                return (
                  <g key={d.date} className="group cursor-help">
                    <title>{`${d.date}: ${d.value}분 연습`}</title>
                    {/* 데이터 막대 */}
                    <rect
                      x={x - 3.5}
                      y={y}
                      width="7"
                      height={Math.max(barHeight, 0)}
                      rx="3.5"
                      className={`transition duration-150 ${
                        isToday 
                          ? 'fill-brand-gold' 
                          : d.value > 0 
                            ? 'fill-slate-705 group-hover:fill-slate-900 dark:fill-slate-400 dark:group-hover:fill-brand-gold' 
                            : 'fill-slate-100 dark:fill-slate-700/30'
                      }`}
                    />

                    {/* 값이 있을 때 막대 상단에 점 그리기 */}
                    {d.value > 0 && (
                      <circle
                        cx={x}
                        cy={y}
                        r="2"
                        className="fill-brand-gold"
                      />
                    )}

                    {/* x축 일자 레이블 - 5일 주기로 표현 */}
                    {index % 4 === 0 && (
                      <text
                        x={x}
                        y={chartHeight + 16}
                        className="text-[8px] font-mono fill-slate-400 font-medium"
                        textAnchor="middle"
                      >
                        {d.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-[10px] text-slate-550 dark:text-slate-400 font-sans border-t border-slate-100 dark:border-slate-800 pt-3" id="chart-legend-labels">
          <div className="flex items-center space-x-3">
            <span className="flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-slate-700 dark:bg-slate-400 inline-block" />
              <span>연습 기록일</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-slate-100 dark:bg-slate-700 inline-block" />
              <span>미기록일</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-brand-gold inline-block" />
              <span>오늘 ({today.toISOString().split('T')[0]})</span>
            </span>
          </div>

          <div className="font-semibold text-slate-700 dark:text-slate-300">
            주 수련 지수: <span className="text-brand-gold font-mono text-xs">94.2 pts</span>
          </div>
        </div>
      </div>

      {/* 레슨 분석 및 리포트 가이드 */}
      <div className="hd-card flex flex-col md:flex-row gap-4 items-start justify-between">
        <div className="space-y-1 font-sans">
          <h3 className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
            <Award className="w-3.5 h-3.5 text-brand-gold" />
            <span>Claking 선생님의 통계 관제 분석 코멘트</span>
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed italic">
            "Harry 학생은 최근 6월 들어 매일 평균 90분 이상의 고른 연습량을 기록하고 있습니다. 특히 주말 연습량이 보충되면서 롱톤의 음정 밀림 현상이 주중 레슨 때 눈에 띄게 줄었습니다. 모차르트 1악장의 완성을 위해 지속적으로 박자 밀림 집중 에튜드를 정복하세요."
          </p>
        </div>
      </div>
    </div>
  );
}
