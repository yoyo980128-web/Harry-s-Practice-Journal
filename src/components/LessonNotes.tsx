import React, { useState } from 'react';
import { Calendar, Save, Trash2, Plus, Edit3, X, BookOpen, User } from 'lucide-react';
import { LessonNote, StudentInfo } from '../types';

interface LessonNotesProps {
  currentStudentId: string;
  students: StudentInfo[];
  lessonNotes: LessonNote[];
  onAddNote: (note: Omit<LessonNote, 'id' | 'createdAt'>) => void;
  onUpdateNote: (note: LessonNote) => void;
  onDeleteNote: (id: string) => void;
  role: 'teacher' | 'student' | 'parent';
}

export default function LessonNotes({
  currentStudentId,
  students,
  lessonNotes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  role
}: LessonNotesProps) {
  const isTeacher = role === 'teacher';
  const studentNotes = lessonNotes.filter(note => note.studentId === currentStudentId);
  const currentStudent = students.find(s => s.id === currentStudentId);

  // 작성 폼 상태
  const [isAdding, setIsAdding] = useState(false);
  const [editingNote, setEditingNote] = useState<LessonNote | null>(null);

  const [lessonDate, setLessonDate] = useState(new Date().toISOString().split('T')[0]);
  const [content, setContent] = useState('');
  const [improvements, setImprovements] = useState('');
  const [teacherMemo, setTeacherMemo] = useState('');
  const [nextLessonDate, setNextLessonDate] = useState('');

  const resetForm = () => {
    setLessonDate(new Date().toISOString().split('T')[0]);
    setContent('');
    setImprovements('');
    setTeacherMemo('');
    setNextLessonDate('');
    setIsAdding(false);
    setEditingNote(null);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !nextLessonDate) {
      alert('레슨 내용과 다음 레슨 날짜는 필수 입력 항목입니다.');
      return;
    }
    onAddNote({
      studentId: currentStudentId,
      lessonDate,
      content,
      improvements,
      teacherMemo,
      nextLessonDate
    });
    resetForm();
  };

  const handleEditInit = (note: LessonNote) => {
    setEditingNote(note);
    setLessonDate(note.lessonDate);
    setContent(note.content);
    setImprovements(note.improvements);
    setTeacherMemo(note.teacherMemo);
    setNextLessonDate(note.nextLessonDate);
    setIsAdding(true);
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNote) return;
    if (!content.trim() || !nextLessonDate) {
      alert('레슨 내용과 다음 레슨 날짜는 필수 입력 항목입니다.');
      return;
    }
    onUpdateNote({
      ...editingNote,
      lessonDate,
      content,
      improvements,
      teacherMemo,
      nextLessonDate
    });
    resetForm();
  };

  return (
    <div className="space-y-4 animate-fade-in" id="lesson-notes-tab">
      {/* 타이틀 헤더 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-1" id="section-header">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-brand-gold" />
            <span>Lesson Notes (레슨노트)</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {currentStudent ? `${currentStudent.name} 학생의 역대 레슨 내용과 선생님 지침 리스트입니다.` : '로딩 중...'}
          </p>
        </div>

        {isTeacher && !isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center space-x-1.5 bg-brand-blue dark:bg-slate-700 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl font-medium text-xs transition duration-150 shadow-xs"
            id="btn-add-lesson"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>새 레슨노트 작성</span>
          </button>
        )}
      </div>

      {/* 등록 및 수정 폼 (선생님 전용) */}
      {isTeacher && isAdding && (
        <form 
          onSubmit={editingNote ? handleUpdate : handleCreate}
          className="hd-card space-y-3.5 animate-fade-in"
          id="lesson-form"
        >
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-2">
            <h2 className="font-bold text-slate-900 dark:text-white flex items-center space-x-1.5 text-sm">
              <Calendar className="w-4 h-4 text-brand-gold" />
              <span>{editingNote ? '레슨노트 수정' : '신규 레슨노트 작성'}</span>
            </h2>
            <button
              type="button"
              onClick={resetForm}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">레슨 날짜</label>
              <input
                type="date"
                required
                value={lessonDate}
                onChange={(e) => setLessonDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">다음 레슨 예정일 *</label>
              <input
                type="date"
                required
                value={nextLessonDate}
                onChange={(e) => setNextLessonDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold font-mono"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">레슨 내용 *</label>
              <textarea
                required
                rows={3}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="오늘 레슨한 핵심 곡명 및 악장의 상세 피드백, 테크닉 점검 내용을 작성해주세요."
                className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">집중 개선 권장 사항 (개선사항)</label>
              <textarea
                rows={2}
                value={improvements}
                onChange={(e) => setImprovements(e.target.value)}
                placeholder="학습 방향, 진도 및 필수 개선 팁을 적어주세요."
                className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">선생님 메모 & 관리 코멘트</label>
              <textarea
                rows={2}
                value={teacherMemo}
                onChange={(e) => setTeacherMemo(e.target.value)}
                placeholder="학습 방향, 진도 및 관리용 메모를 기록하세요."
                className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold leading-relaxed"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100 dark:border-slate-700/80">
            <button
              type="button"
              onClick={resetForm}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition"
            >
              취소
            </button>
            <button
              type="submit"
              className="flex items-center space-x-1.5 bg-brand-gold hover:bg-amber-600 text-white px-4 py-1.5 rounded-lg font-medium text-xs transition duration-150 shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{editingNote ? '수정완료' : '레슨노트 저장'}</span>
            </button>
          </div>
        </form>
      )}

      {/* 레슨노트 카드 목록 리스트 */}
      <div className="space-y-4.5" id="lesson-cards-container">
        {studentNotes.length > 0 ? (
          studentNotes.map((note) => (
            <div 
              key={note.id}
              className="hd-card flex flex-col space-y-3"
              id={`lesson-card-${note.id}`}
            >
              {/* 상단 바 */}
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-750 flex items-center justify-center">
                    <Calendar className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-slate-950 dark:text-white flex items-center space-x-2">
                      <span>레슨일: {note.lessonDate}</span>
                    </div>
                    <div className="text-[10px] text-brand-gold font-bold">다음 레슨: {note.nextLessonDate}</div>
                  </div>
                </div>

                {isTeacher && (
                  <div className="flex items-center space-x-1" id="teacher-controls">
                    <button
                      onClick={() => handleEditInit(note)}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition rounded-md hover:bg-slate-50 dark:hover:bg-slate-700/40"
                      title="레슨노트 수정"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('정말로 이 레슨 노트를 삭제하시겠습니까?')) {
                          onDeleteNote(note.id);
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-650 dark:hover:text-rose-450 transition rounded-md hover:bg-slate-50 dark:hover:bg-slate-700/40"
                      title="레슨노트 삭제"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* 디테일 내용 */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {/* 1. 레슨 상세 피드백 */}
                <div className="md:col-span-8 space-y-3">
                  <p className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {note.content}
                  </p>

                  {note.improvements && (
                    <div className="space-y-1">
                      <h3 className="text-[10px] font-bold text-rose-500 dark:text-rose-400 uppercase tracking-wider">필수 교정 및 집중 과제</h3>
                      <div className="bg-rose-50/20 dark:bg-rose-950/10 border border-rose-100/20 dark:border-rose-900/10 rounded-lg p-2.5">
                        <p className="text-xs text-slate-800 dark:text-slate-205 whitespace-pre-wrap leading-relaxed">
                          {note.improvements}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. 메모 (선생님 다이어리 코멘트) */}
                <div className="md:col-span-4 bg-slate-50/60 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-750/30 rounded-lg p-3 self-start">
                  <div className="flex items-center space-x-1 mb-1.5">
                    <User className="w-3.5 h-3.5 text-brand-gold" />
                    <h4 className="text-[10px] font-bold text-slate-505 dark:text-slate-400 uppercase tracking-wider">동반 레슨 코멘트</h4>
                  </div>
                  <p className="text-xs text-slate-705 dark:text-slate-300 leading-relaxed whitespace-pre-wrap italic">
                    {note.teacherMemo || '기재된 레슨 메모 없음'}
                  </p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="hd-card py-10 text-center text-slate-400 space-y-1.5">
            <BookOpen className="w-9 h-9 mx-auto stroke-1" />
            <h3 className="font-bold text-slate-600 dark:text-slate-305 text-sm">표시할 레슨노트가 없습니다</h3>
            <p className="text-xs">우측 상단 '새 레슨노트 작성' 버튼을 눌러 첫 레슨노트를 등록해주세요.</p>
          </div>
        )}
      </div>
    </div>
  );
}
