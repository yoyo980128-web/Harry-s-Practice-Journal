import React, { useState } from 'react';
import { CheckSquare, Square, Trash2, Plus, AlertCircle, CheckCircle2, Bookmark } from 'lucide-react';
import { Assignment, StudentInfo } from '../types';

interface AssignmentsProps {
  currentStudentId: string;
  students: StudentInfo[];
  assignments: Assignment[];
  onAddAssignment: (assignment: Omit<Assignment, 'id' | 'isCompleted' | 'createdAt'>) => void;
  onToggleComplete: (id: string) => void;
  onDeleteAssignment: (id: string) => void;
  role: 'teacher' | 'student' | 'parent';
}

export default function Assignments({
  currentStudentId,
  students,
  assignments,
  onAddAssignment,
  onToggleComplete,
  onDeleteAssignment,
  role
}: AssignmentsProps) {
  const isTeacher = role === 'teacher';
  const isParent = role === 'parent';
  const currentStudent = students.find(s => s.id === currentStudentId);
  const studentAssignments = assignments.filter(a => a.studentId === currentStudentId);

  // 등록 폼 상태
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('과제 제목을 입력해 주세요.');
      return;
    }
    onAddAssignment({
      studentId: currentStudentId,
      title,
      description,
      priority
    });
    setTitle('');
    setDescription('');
    setPriority('medium');
    setIsAdding(false);
  };

  const getPriorityBadgeClass = (p: 'high' | 'medium' | 'low') => {
    switch (p) {
      case 'high':
        return 'hd-badge hd-status-urgent border border-rose-200/40';
      case 'medium':
        return 'hd-badge hd-status-review border border-amber-200/40';
      case 'low':
        return 'hd-badge hd-status-draft border border-slate-250/45';
    }
  };

  const getPriorityLabel = (p: 'high' | 'medium' | 'low') => {
    switch (p) {
      case 'high': return '우선순위: 긴급(입시 필수)';
      case 'medium': return '우선순위: 보통';
      case 'low': return '우선순위: 낮음';
    }
  };

  // 과제 정렬: 미완료 우선 -> 우선순위 높은 순
  const sortedAssignments = [...studentAssignments].sort((a, b) => {
    if (a.isCompleted !== b.isCompleted) {
      return a.isCompleted ? 1 : -1;
    }
    const priorityWeight = { high: 3, medium: 2, low: 1 };
    return priorityWeight[b.priority] - priorityWeight[a.priority];
  });

  const totalCount = studentAssignments.length;
  const completedCount = studentAssignments.filter(a => a.isCompleted).length;
  const progressRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-4 animate-fade-in" id="assignments-tab">
      {/* 헤더 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-1">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 text-brand-gold" />
            <span>Assignments (과제물 관리)</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {currentStudent ? `${currentStudent.name} 학생의 과제 및 진척도 요약입니다.` : '로딩 중...'}
          </p>
        </div>

        {isTeacher && !isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center space-x-1.5 bg-brand-blue dark:bg-slate-700 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl font-medium text-xs transition duration-150 shadow-xs"
            id="btn-add-assignment"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>새 과제 등록</span>
          </button>
        )}
      </div>

      {/* 진척도 카드 */}
      <div className="hd-card flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-0.5">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">과제 완료 상태</div>
          <div className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
            총 {totalCount}개 중 {completedCount}개 수련 완료
          </div>
        </div>

        <div className="flex-1 max-w-md space-y-1.5">
          <div className="flex justify-between text-[11px] font-mono font-bold">
            <span className="text-slate-500">진행률</span>
            <span className="text-brand-gold">{progressRate}%</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-brand-gold h-full rounded-full transition-all duration-300" 
              style={{ width: `${progressRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* 과제 등록 폼 (선생님 전용) */}
      {isTeacher && isAdding && (
        <form 
          onSubmit={handleSubmit}
          className="hd-card space-y-3.5 animate-fade-in"
          id="assignment-form"
        >
          <div className="border-b border-slate-100 dark:border-slate-700 pb-2 flex items-center justify-between">
            <h2 className="font-bold text-slate-900 dark:text-white text-sm">새로운 과제 출제</h2>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              취소
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">과제 제목 *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="예: 모차르트 협주곡 전반부 악상 기호 살려 암보하기"
                className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">중요도 / 우선순위</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'high' | 'medium' | 'low')}
                className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold"
              >
                <option value="high">높음 (입시 필수코스)</option>
                <option value="medium">보통</option>
                <option value="low">낮음 (선택 과제)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">상세 조건 및 설명</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="과제의 구체적인 피드백, 템포 타겟 및 일일 권장 수련 시간을 입력하세요."
              className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold leading-relaxed"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-1 border-t border-slate-100 dark:border-slate-700/80">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition"
            >
              취소
            </button>
            <button
              type="submit"
              className="bg-brand-gold hover:bg-amber-600 text-white px-4 py-1.5 rounded-lg font-medium text-xs transition shadow-xs"
            >
              출제 완료
            </button>
          </div>
        </form>
      )}

      {/* 과제 목록 카드 리스트 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="assignment-grid">
        {sortedAssignments.length > 0 ? (
          sortedAssignments.map((assign) => (
            <div
              key={assign.id}
              className={`border rounded-xl p-4.5 shadow-xs transition duration-150 relative flex flex-col justify-between ${
                assign.isCompleted 
                  ? 'bg-slate-50/50 dark:bg-slate-850/40 border-slate-200/50 dark:border-slate-700/30 opacity-75' 
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:shadow-sm'
              }`}
            >
              {/* 바디 상부 */}
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2">
                    <span className={getPriorityBadgeClass(assign.priority)}>
                      {getPriorityLabel(assign.priority)}
                    </span>
                  </div>

                  {isTeacher && (
                    <button
                      onClick={() => {
                        if (confirm('이 과제를 정말 삭제하시겠습니까?')) {
                          onDeleteAssignment(assign.id);
                        }
                      }}
                      className="text-slate-400 hover:text-rose-650 transition p-1 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700/40"
                      title="과제 제거"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="mt-2.5 flex items-start space-x-2.5">
                  {/* 체크박스 섹션 */}
                  {!isParent ? (
                    <button
                      onClick={() => onToggleComplete(assign.id)}
                      className="mt-0.5 text-slate-400 hover:text-brand-gold transition duration-150 flex-shrink-0"
                      title={assign.isCompleted ? '과제 미완료로 돌리기' : '과제 완료 체크'}
                    >
                      {assign.isCompleted ? (
                        <CheckSquare className="w-4.5 h-4.5 text-brand-gold fill-brand-gold/10" />
                      ) : (
                        <Square className="w-4.5 h-4.5 text-slate-350 dark:text-slate-600" />
                      )}
                    </button>
                  ) : (
                    <div className="mt-0.5 flex-shrink-0">
                      {assign.isCompleted ? (
                        <CheckSquare className="w-4.5 h-4.5 text-emerald-500 opacity-80" />
                      ) : (
                        <Square className="w-4.5 h-4.5 text-slate-300 dark:text-slate-600 opacity-60" />
                      )}
                    </div>
                  )}

                  <div className="space-y-1">
                    <h3 className={`text-sm font-bold text-slate-900 dark:text-white ${assign.isCompleted ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                      {assign.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-350 whitespace-pre-wrap leading-relaxed">
                      {assign.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* 완료 상태 꼬리표 */}
              <div className="mt-3.5 pt-2.5 border-t border-slate-100/80 dark:border-slate-700/50 flex items-center justify-between text-[11px] text-slate-450">
                <span className="font-mono">등록일: {assign.createdAt.split('T')[0]}</span>
                {assign.isCompleted && assign.completedAt && (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded">
                    완료일: {assign.completedAt.split('T')[0]}
                  </span>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-1 md:col-span-2 hd-card py-10 text-center text-slate-400 space-y-1.5">
            <Bookmark className="w-9 h-9 mx-auto stroke-1" />
            <h3 className="font-bold text-slate-600 dark:text-slate-305 text-sm">현재 등록된 과제가 없습니다</h3>
            <p className="text-xs">학생이 열심히 수련하고 있거나, 선생님이 등록한 첫 과제가 없습니다.</p>
          </div>
        )}
      </div>
    </div>
  );
}
