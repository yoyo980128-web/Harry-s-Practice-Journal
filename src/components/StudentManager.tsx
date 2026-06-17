import React, { useState } from 'react';
import { Plus, X, UserCheck, Award, MessageCircle } from 'lucide-react';
import { StudentInfo } from '../types';

interface StudentManagerProps {
  onAddStudent: (student: StudentInfo) => void;
  onClose: () => void;
}

export default function StudentManager({ onAddStudent, onClose }: StudentManagerProps) {
  const [name, setName] = useState('');
  const [instrument, setInstrument] = useState('Clarinet (클라리넷)');
  const [targetSchool, setTargetSchool] = useState('');
  const [parentName, setParentName] = useState('');
  const [memo, setMemo] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !targetSchool.trim() || !parentName.trim()) {
      alert('모든 필수 항목을 기입해 주십시오.');
      return;
    }

    const newStudentId = `student-${Date.now()}`;
    const newStudent: StudentInfo = {
      id: newStudentId,
      name,
      instrument,
      targetSchool,
      parentName,
      memo
    };

    onAddStudent(newStudent);
    alert(`${name} 학생이 성공적으로 등록되었습니다. 대시보드 상단에서 학생을 전환하여 레슨을 관리할 수 있습니다.`);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="student-manager-modal">
      <div 
        className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl max-w-md w-full p-4 shadow-xl space-y-3.5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
          <div className="flex items-center space-x-1.5">
            <UserCheck className="w-4 h-4 text-brand-gold" />
            <span className="font-extrabold text-slate-900 dark:text-white text-sm">새 입시생(학생) 신규 등록</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* 폼 */}
        <form onSubmit={handleSubmit} className="space-y-3 font-sans">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">학생 이름 *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="예: 김민수"
                className="w-full bg-slate-50 dark:bg-slate-900/65 border border-slate-205 rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">소유 악기 *</label>
              <input
                type="text"
                required
                value={instrument}
                onChange={(e) => setInstrument(e.target.value)}
                placeholder="예: 클라리넷 (R13)"
                className="w-full bg-slate-50 dark:bg-slate-900/65 border border-slate-205 rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">지향 타겟 입시 대학 *</label>
              <input
                type="text"
                required
                value={targetSchool}
                onChange={(e) => setTargetSchool(e.target.value)}
                placeholder="예: 한예종 기악과"
                className="w-full bg-slate-50 dark:bg-slate-900/65 border border-slate-205 rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">학부모 성함 *</label>
              <input
                type="text"
                required
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                placeholder="예: 김민수 어머니"
                className="w-full bg-slate-50 dark:bg-slate-900/65 border border-slate-205 rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 mb-1">선생님 관제 코멘트 및 첫 학생 메모</label>
            <textarea
              rows={2}
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="호흡법 버릇, 장단점 및 현재 교정해야 할 테크닉 로드맵을 사전에 적어둘 수 있습니다."
              className="w-full bg-slate-50 dark:bg-slate-900/65 border border-slate-205 rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-brand-gold leading-relaxed"
            />
          </div>

          {/* 액션 */}
          <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition"
            >
              닫기
            </button>
            <button
               type="submit"
               className="bg-brand-gold hover:bg-amber-600 text-white px-3.5 py-1.5 rounded-lg font-bold text-xs transition shadow-xs"
            >
              학생 추가하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
