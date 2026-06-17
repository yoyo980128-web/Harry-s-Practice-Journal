import React, { useState } from 'react';
import { Calendar, Check, AlertTriangle, MessageSquare, Send, ThumbsUp, RefreshCcw, Lock } from 'lucide-react';
import { PracticePlan, PlannerStatus, StudentInfo, DailyPlan } from '../types';

interface PracticePlannerProps {
  currentStudentId: string;
  students: StudentInfo[];
  practicePlans: PracticePlan[];
  onAddPlan: (plan: Omit<PracticePlan, 'id' | 'status' | 'updatedAt'>) => void;
  onUpdatePlan: (plan: PracticePlan) => void;
  role: 'teacher' | 'student' | 'parent';
}

export default function PracticePlanner({
  currentStudentId,
  students,
  practicePlans,
  onAddPlan,
  onUpdatePlan,
  role
}: PracticePlannerProps) {
  const isTeacher = role === 'teacher';
  const isStudent = role === 'student';
  const isParent = role === 'parent';
  const currentStudent = students.find(s => s.id === currentStudentId);

  // 이 학생의 플랜 목록
  const studentPlans = practicePlans.filter(p => p.studentId === currentStudentId);
  const activePlan = studentPlans[0]; // 최신 플랜을 가져옴

  // 1. 신규 셋업 폼 상태 (선생님이 설정)
  const [isSettingUp, setIsSettingUp] = useState(false);
  const [lessonDate, setLessonDate] = useState('2026-06-17');
  const [nextLessonDate, setNextLessonDate] = useState('2026-06-24');

  // 2. 학생 계획 입력용 임시 저장 상태
  const [tempDailyPlans, setTempDailyPlans] = useState<DailyPlan[]>([]);
  const [activePlanId, setActivePlanId] = useState<string | null>(null);

  // 3. 선생님 수정요청 피드백 코멘트 폼 상태
  const [comment, setComment] = useState('');
  const [showRevisionForm, setShowRevisionForm] = useState(false);

  // 컴포넌트 마운트 시 나 상태 바뀔 때 임시계획 동기화
  React.useEffect(() => {
    if (activePlan) {
      setTempDailyPlans([...activePlan.dailyPlans]);
      setActivePlanId(activePlan.id);
    } else {
      setTempDailyPlans([]);
      setActivePlanId(null);
    }
  }, [activePlan]);

  // 시작일과 종료일 사이의 날짜 목록 배열 구하기 (레슨 다음날 ~ 다음 레슨 당일까지 편리하게 연습 7일 계산)
  const calculateDaysList = (start: string, end: string): string[] => {
    const dates: string[] = [];
    const startDate = new Date(start);
    const endDate = new Date(end);
    
    // start 다음 날부터 하루씩 더해가며 end까지 추가
    let curr = new Date(startDate);
    curr.setDate(curr.getDate() + 1); // 레슨 다음날부터 계획

    while (curr <= endDate) {
      dates.push(curr.toISOString().split('T')[0]);
      curr.setDate(curr.getDate() + 1);
    }
    return dates;
  };

  // 플래너 신규 기간 셋업 (선생님 전용)
  const handleSetupPlans = (e: React.FormEvent) => {
    e.preventDefault();
    if (new Date(lessonDate) >= new Date(nextLessonDate)) {
      alert('다음 레슨 날짜는 현재 레슨 날짜보다 늦어야 합니다.');
      return;
    }

    const calculatedDates = calculateDaysList(lessonDate, nextLessonDate);
    const dailyPlans: DailyPlan[] = calculatedDates.map(date => ({
      date,
      tasks: '',
      isCompleted: false
    }));

    onAddPlan({
      studentId: currentStudentId,
      lessonDate,
      nextLessonDate,
      dailyPlans
    });
    setIsSettingUp(false);
  };

  // 학생: 개별 일자의 연습 계획 수정 이벤트
  const handleTaskChange = (index: number, text: string) => {
    const updated = [...tempDailyPlans];
    updated[index].tasks = text;
    setTempDailyPlans(updated);
  };

  // 학생: 모바일 및 웹에서 계획 완료 체크 토글
  const handleToggleTaskComplete = (index: number) => {
    const updated = [...tempDailyPlans];
    updated[index].isCompleted = !updated[index].isCompleted;
    setTempDailyPlans(updated);
    
    // 바로 저장 처리
    if (activePlan) {
      onUpdatePlan({
        ...activePlan,
        dailyPlans: updated,
        updatedAt: new Date().toISOString()
      });
    }
  };

  // 학생: 계획 임시저정 버튼
  const handleSaveDraft = () => {
    if (!activePlan) return;
    onUpdatePlan({
      ...activePlan,
      dailyPlans: tempDailyPlans,
      updatedAt: new Date().toISOString()
    });
    alert('작성 중인 플랜이 임시저장되었습니다.');
  };

  // 학생: 선생님께 검토 요청 제출
  const handleRequestReview = () => {
    if (!activePlan) return;
    // 계획이 하나라도 비어있는지 체크
    const emptyPlanExists = tempDailyPlans.some(p => !p.tasks.trim());
    if (emptyPlanExists) {
      if (!confirm('아직 계획을 적지 않은 일자가 있습니다. 무시하고 검토를 요청할까요?')) {
        return;
      }
    }

    onUpdatePlan({
      ...activePlan,
      status: 'pending_review',
      dailyPlans: tempDailyPlans,
      updatedAt: new Date().toISOString()
    });
    alert('선생님께 연습 계획 승인 검토 요청이 전송되었습니다!');
  };

  // 선생님: 계획 최종 승인완료 처리
  const handleApprove = () => {
    if (!activePlan) return;
    onUpdatePlan({
      ...activePlan,
      status: 'approved',
      comment: '연습 계획이 훌륭합니다. 이대로 충실히 연습을 완료해 주세요! 파이팅.',
      updatedAt: new Date().toISOString()
    });
    alert('학습계획을 최종 승인하였습니다.');
  };

  // 선생님: 계획 수정요청 처리
  const handleRequestRevision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePlan) return;
    if (!comment.trim()) {
      alert('수정 요청 세부 가이드를 적어주세요.');
      return;
    }
    onUpdatePlan({
      ...activePlan,
      status: 'revision_requested',
      comment: comment,
      updatedAt: new Date().toISOString()
    });
    setShowRevisionForm(false);
    setComment('');
    alert('수정 보완 요청을 학생에게 발송했습니다.');
  };

  // 상태 배지 클래스 매핑
  const getStatusBadge = (status: PlannerStatus) => {
    switch (status) {
      case 'draft':
        return <span className="bg-slate-100 text-slate-705 dark:bg-slate-700 dark:text-slate-300 border border-slate-205 px-2 py-0.5 rounded text-[9px] font-bold">작성 중</span>;
      case 'pending_review':
        return <span className="bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-201 px-2 py-0.5 rounded text-[9px] font-bold animate-pulse">승인 대기 중</span>;
      case 'approved':
        return <span className="bg-emerald-50 text-emerald-600 dark:bg-emerald-955 dark:text-emerald-300 border border-emerald-201 px-2 py-0.5 rounded text-[9px] font-bold inline-flex items-center gap-1">✓ 최종 승인 완수</span>;
      case 'revision_requested':
        return <span className="bg-rose-55 text-rose-600 dark:bg-rose-955 dark:text-rose-300 border border-rose-201 px-2 py-0.5 rounded text-[9px] font-bold">⚠ 재정비 요청됨</span>;
    }
  };

  // 날짜 보기 좋은 포맷 헬퍼
  const formatDateKorean = (dateStr: string) => {
    const d = new Date(dateStr);
    const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
    return `${d.getMonth() + 1}월 ${d.getDate()}일 (${weekdays[d.getDay()]})`;
  };

  return (
    <div className="space-y-4 animate-fade-in" id="planner-tab">
      {/* 타이틀 헤더 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-1" id="planner-header">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-brand-gold" />
            <span>Practice Planner (주간 연습계획 및 승인)</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            레슨 일자 간 자동으로 도출된 연습 기간별 맞춤 수련 계획 시스템입니다.
          </p>
        </div>

        {isTeacher && !isSettingUp && (
          <button
            onClick={() => setIsSettingUp(true)}
            className="flex items-center space-x-1.5 bg-brand-blue dark:bg-slate-700 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl font-medium text-xs transition duration-150 shadow-xs"
            id="btn-add-planner"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>새 레슨기간 플래너 설정</span>
          </button>
        )}
      </div>

      {/* 선생님 신규 레슨기간 셋업 폼 */}
      {isTeacher && isSettingUp && (
        <form 
          onSubmit={handleSetupPlans}
          className="hd-card space-y-3.5 animate-fade-in"
          id="setup-planner-form"
        >
          <div className="border-b border-slate-100 dark:border-slate-700 pb-2 flex items-center justify-between">
            <h2 className="font-bold text-slate-900 dark:text-white text-sm">새로운 연습 가능 기간 정의</h2>
            <button
              type="button"
              onClick={() => setIsSettingUp(false)}
              className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              취소
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">레슨 날짜 (시작일) *</label>
              <input
                type="date"
                required
                value={lessonDate}
                onChange={(e) => setLessonDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">다음 레슨 날짜 (종료일) *</label>
              <input
                type="date"
                required
                value={nextLessonDate}
                onChange={(e) => setNextLessonDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold font-mono"
              />
            </div>
          </div>

          <div className="p-3 bg-amber-50/40 dark:bg-amber-950/10 border border-brand-gold/15 rounded-lg flex items-start space-x-2">
            <AlertTriangle className="w-3.5 h-3.5 text-brand-gold flex-shrink-0 mt-0.5" />
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              설정 시 레슨 다음 날부터 다음 레슨 당일까지 날짜별 연습 칸이 자동으로 산출됩니다. 예시: 17일 레슨, 24일 다음 레슨 설정 시 '18일 ~ 24일' 총 7일 목록이 매핑되어 학생이 세부 플랜을 제출할 수 있게 됩니다.
            </p>
          </div>

          <div className="flex justify-end space-x-2 pt-1 border-t border-slate-100 dark:border-slate-700/80">
            <button
              type="button"
              onClick={() => setIsSettingUp(false)}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition"
            >
              취소
            </button>
            <button
              type="submit"
              className="bg-brand-gold hover:bg-amber-600 text-white px-4 py-1.5 rounded-lg font-medium text-xs transition shadow-xs"
            >
              동적 계산 및 생성
            </button>
          </div>
        </form>
      )}

      {/* 등록된 플랜이 없을 때 */}
      {!activePlan && (
        <div className="hd-card py-10 text-center text-slate-400 space-y-1.5">
          <Calendar className="w-9 h-9 mx-auto stroke-1" />
          <h3 className="font-bold text-slate-600 dark:text-slate-305 text-sm">현재 정의된 연습 계획 기간이 없습니다</h3>
          {isTeacher ? (
            <p className="text-xs">우측 상단 '새 레슨기간 플래너 설정'을 클릭하여 먼저 시작일과 종료일을 셋업해주세요.</p>
          ) : (
            <p className="text-xs">선생님(Claking)이 먼저 레슨 날짜 주기를 등록하시면 계획을 입력하실 수 있습니다.</p>
          )}
        </div>
      )}

      {/* 플래너 메인 컨테이너 */}
      {activePlan && (
        <div className="space-y-4" id="planner-detail-box">
          {/* 플래너 헤더 메타정보 */}
          <div className="hd-card flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">주간 집중 트레이닝 플래너</div>
              <div className="text-sm font-extrabold text-slate-900 dark:text-white flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span>{activePlan.lessonDate}</span>
                <span className="text-slate-300 dark:text-slate-650">➔</span>
                <span>{activePlan.nextLessonDate}</span>
                <span className="text-[10px] font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/20 px-2 py-0.5 rounded font-mono">
                  연습 기간: {activePlan.dailyPlans.length}일
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {getStatusBadge(activePlan.status)}
            </div>
          </div>

          {/* 피드백 코멘트 영역 (선생님 피드백 또는 수정 요청 코멘트가 있을 때 상단 노출) */}
          {activePlan.comment && (
            <div className="p-3 bg-amber-50/20 dark:bg-amber-950/10 border border-brand-gold/10 rounded-lg flex items-start space-x-2.5" id="planner-feedback-area">
              <MessageSquare className="w-4 h-4 text-brand-gold flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">선생님 확인 코멘트 및 피드백</h4>
                <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap italic">
                  "{activePlan.comment}"
                </p>
              </div>
            </div>
          )}

          {/* 승인 액션 바 (선생님 전용 - 검토요청 중일 때 나타남) */}
          {isTeacher && activePlan.status === 'pending_review' && (
            <div className="p-4 bg-indigo-50/20 dark:bg-indigo-950/10 border border-indigo-150/20 rounded-xl flex flex-col space-y-3" id="teacher-review-actions">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-indigo-600 " />
                <span className="text-xs font-bold text-slate-900 dark:text-white">학생이 연습 계획 승인을 요구하고 있습니다. 승인 여부를 선택하세요.</span>
              </div>

              {!showRevisionForm ? (
                <div className="flex items-center space-x-2.5">
                  <button
                    onClick={handleApprove}
                    className="flex items-center space-x-1 bg-brand-gold hover:bg-amber-600 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition shadow-xs"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>최종 승인하기</span>
                  </button>
                  <button
                    onClick={() => setShowRevisionForm(true)}
                    className="flex items-center space-x-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-705 text-rose-655 px-3.5 py-1.5 rounded-lg text-xs font-bold transition"
                  >
                    <RefreshCcw className="w-3.5 h-3.5" />
                    <span>수정 요청하기</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRequestRevision} className="space-y-3 animate-fade-in">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-550 mb-1">수정 보완 권고사항 코멘트 *</label>
                    <textarea
                      required
                      rows={2}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="예: 스케일 조 바꾸어 연습을 권장합니다."
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      type="submit"
                      className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-lg text-[11px] font-semibold transition"
                    >
                      요청 발송
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowRevisionForm(false);
                        setComment('');
                      }}
                      className="text-slate-400 hover:text-slate-600 text-[11px] font-medium px-2 py-1.5"
                    >
                      취소
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* 일자별 계획 시트 */}
          <div className="hd-card" id="daily-plans-wrapper">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-2 font-extrabold text-sm text-slate-800 dark:text-slate-200 flex items-center justify-between">
              <span>일자별 연습 보존 스케줄러 시트</span>
              {activePlan.status === 'approved' && isStudent && (
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 border border-emerald-500/10 bg-emerald-50/20 px-2 py-0.5 rounded">
                  승인 완료: 매일 달성 체크를 활용하세요
                </span>
              )}
            </div>

            <div className="divide-y divide-slate-100/50 dark:divide-slate-800/40" id="daily-plans-list font-sans">
              {tempDailyPlans.map((plan, index) => {
                const isApproved = activePlan.status === 'approved';
                // 편집 허용 여부:
                const canEditTasks = isStudent && (activePlan.status === 'draft' || activePlan.status === 'revision_requested');
                
                return (
                  <div 
                    key={plan.date} 
                    className={`py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                      plan.isCompleted ? 'bg-slate-50/10 dark:bg-slate-900/10' : 'bg-white dark:bg-slate-800'
                    }`}
                  >
                    {/* 날짜 라벨과 체크박스 */}
                    <div className="sm:w-1/4 flex items-center justify-between sm:flex-col sm:items-start sm:justify-start gap-1">
                      <span className="font-bold text-slate-800 dark:text-slate-205 text-xs font-mono">
                        {formatDateKorean(plan.date)}
                      </span>
                      
                      {/* 계획 달성 체크단추 */}
                      {isStudent && isApproved ? (
                        <button
                          onClick={() => handleToggleTaskComplete(index)}
                          className="flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-slate-650 dark:text-slate-400 hover:border-brand-gold hover:text-brand-gold transition"
                        >
                          {plan.isCompleted ? (
                            <>
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              <span className="text-emerald-700 dark:text-emerald-400">완료됨</span>
                            </>
                          ) : (
                            <>
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-350" />
                              <span>달성 체크</span>
                            </>
                          )}
                        </button>
                      ) : (
                        plan.isCompleted ? (
                          <span className="inline-flex items-center space-x-1 font-bold text-[10px] text-emerald-600 bg-emerald-50 dark:bg-emerald-950/10 px-2 py-0.5 rounded">
                            ✓ 연습 이행함
                          </span>
                        ) : null
                      )}
                    </div>

                    {/* 계획 입력란 */}
                    <div className="flex-1">
                      {canEditTasks ? (
                        <input
                          type="text"
                          value={plan.tasks}
                          onChange={(e) => handleTaskChange(index, e.target.value)}
                          placeholder="연습할 스케일, 악장 및 세부 수련량을 채워주세요."
                          className="w-full bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700/80 rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold"
                        />
                      ) : (
                        <p className={`text-xs leading-relaxed p-2 rounded-lg ${
                          plan.tasks.trim() 
                            ? 'bg-slate-50 dark:bg-slate-900/30 text-slate-800 dark:text-slate-250 font-medium' 
                            : 'bg-slate-50/50 dark:bg-slate-900/10 text-slate-400 italic'
                        }`}>
                          {plan.tasks.trim() ? plan.tasks : '아직 작성된 연습 계획 상세 가이드가 없습니다.'}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 하단 액션 버튼들 */}
          {isStudent && (activePlan.status === 'draft' || activePlan.status === 'revision_requested') && (
            <div className="flex items-center justify-end space-x-2 pt-1" id="student-actions-row">
              <button
                type="button"
                onClick={handleSaveDraft}
                className="px-4 py-1.5 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg transition"
              >
                임시 저장
              </button>
              <button
                type="button"
                onClick={handleRequestReview}
                className="flex items-center space-x-1 bg-brand-gold hover:bg-amber-600 text-white px-4 py-1.5 text-xs font-bold rounded-lg transition shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                <span>선생님 검토 요청</span>
              </button>
            </div>
          )}

          {/* 승인 가이드라인 */}
          {isStudent && activePlan.status === 'pending_review' && (
            <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg flex items-center space-x-2 text-xs text-slate-500">
              <Lock className="w-3.5 h-3.5" />
              <span>현재 플랜이 검토 승인 대기 중 상태이므로 내용을 고칠 수 없습니다. 대기해주시면 Claking 선생님이 승인을 주십니다.</span>
            </div>
          )}
          
          {isStudent && activePlan.status === 'approved' && (
            <div className="p-3 bg-emerald-50/15 border border-emerald-500/10 rounded-lg flex items-center space-x-2 text-xs text-emerald-700 dark:text-emerald-400">
              <Check className="w-3.5 h-3.5" />
              <span>선생님께 최종 승인 완료된 계획입니다. 매일 주어지는 목표를 다 성취하고 ‘연습 달성하기’를 클릭해 수련도를 누적하세요!</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
