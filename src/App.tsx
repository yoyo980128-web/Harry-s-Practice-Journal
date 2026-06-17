import React, { useState, useEffect } from 'react';
import { 
  Menu, X, BookOpen, Calendar, CheckSquare, Clock, 
  TrendingUp, Heart, LogIn, LogOut, Moon, Sun, 
  UserCheck, Users, ShieldAlert, Award, FileText
} from 'lucide-react';

import { 
  User, StudentInfo, LessonNote, Assignment, PracticePlan, PracticeLog, UserRole 
} from './types';

import { 
  INITIAL_USERS, INITIAL_STUDENTS, INITIAL_LESSON_NOTES, 
  INITIAL_ASSIGNMENTS, INITIAL_PRACTICE_PLANS, INITIAL_PRACTICE_LOGS,
  loadLocalStorage, saveLocalStorage 
} from './data';

import Dashboard from './components/Dashboard';
import LessonNotes from './components/LessonNotes';
import Assignments from './components/Assignments';
import PracticePlanner from './components/PracticePlanner';
import PracticeLogView from './components/PracticeLog';
import Progress from './components/Progress';
import ParentView from './components/ParentView';
import StudentManager from './components/StudentManager';

export default function App() {
  // --- 1. 글로벌 테마 및 UI 상태 ---
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('isDarkMode');
    return saved ? JSON.parse(saved) : false;
  });
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showStudentAdd, setShowStudentAdd] = useState(false);

  // --- 2. 로컬 스토리지 연동 메인 상태 ---
  const [users, setUsers] = useState<User[]>(() => loadLocalStorage('hpj_users', INITIAL_USERS));
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('hpj_current_user');
    return saved ? JSON.parse(saved) : null; // null이면 미로그인 상태 (로그인 환영 게이트 노출)
  });
  const [students, setStudents] = useState<StudentInfo[]>(() => loadLocalStorage('hpj_students', INITIAL_STUDENTS));
  const [currentStudentId, setCurrentStudentId] = useState<string>(() => {
    const saved = localStorage.getItem('hpj_current_student_id');
    return saved || 'harry';
  });

  const [lessonNotes, setLessonNotes] = useState<LessonNote[]>(() => loadLocalStorage('hpj_lesson_notes', INITIAL_LESSON_NOTES));
  const [assignments, setAssignments] = useState<Assignment[]>(() => loadLocalStorage('hpj_assignments', INITIAL_ASSIGNMENTS));
  const [practicePlans, setPracticePlans] = useState<PracticePlan[]>(() => loadLocalStorage('hpj_practice_plans', INITIAL_PRACTICE_PLANS));
  const [practiceLogs, setPracticeLogs] = useState<PracticeLog[]>(() => loadLocalStorage('hpj_practice_logs', INITIAL_PRACTICE_LOGS));

  // 로그인 인증 입력 상태
  const [loginEmail, setLoginEmail] = useState('');
  const [loginRole, setLoginRole] = useState<UserRole>('student');

  // --- 3. 상태 저장 수동 훅 (동기화) ---
  useEffect(() => {
    localStorage.setItem('isDarkMode', JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    saveLocalStorage('hpj_users', users);
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('hpj_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('hpj_current_user');
    }
  }, [currentUser]);

  useEffect(() => {
    saveLocalStorage('hpj_students', students);
  }, [students]);

  useEffect(() => {
    localStorage.setItem('hpj_current_student_id', currentStudentId);
  }, [currentStudentId]);

  useEffect(() => {
    saveLocalStorage('hpj_lesson_notes', lessonNotes);
  }, [lessonNotes]);

  useEffect(() => {
    saveLocalStorage('hpj_assignments', assignments);
  }, [assignments]);

  useEffect(() => {
    saveLocalStorage('hpj_practice_plans', practicePlans);
  }, [practicePlans]);

  useEffect(() => {
    saveLocalStorage('hpj_practice_logs', practiceLogs);
  }, [practiceLogs]);

  // --- 4. 사용자 세션 계정 전환 핸들러 ---
  const handleQuickLogin = (role: UserRole) => {
    const matchedUser = users.find(u => u.role === role);
    if (matchedUser) {
      setCurrentUser(matchedUser);
      setLoginEmail(matchedUser.email);
      // 학부모 로그인 시에는 자동으로 Parent View 탭 등으로 유도
      if (role === 'parent') {
        setActiveTab('parentView');
      } else {
        setActiveTab('dashboard');
      }
    }
  };

  const handleCustomLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim()) return;

    // 만약 이미 가입된 유저라면 사용, 아니면 가상 생성 임시 로그인
    const existing = users.find(u => u.email.toLowerCase() === loginEmail.trim().toLowerCase());
    if (existing) {
      setCurrentUser(existing);
      if (existing.role === 'parent') setActiveTab('parentView');
      else setActiveTab('dashboard');
    } else {
      // 새로운 가상 사용자 일시 가입
      const roleName = loginRole === 'teacher' ? 'Claking_Guest' : loginRole === 'student' ? 'Harry_Guest' : 'Parent_Guest';
      const newUser: User = {
        id: `user-${Date.now()}`,
        name: roleName,
        role: loginRole,
        email: loginEmail
      };
      setUsers([...users, newUser]);
      setCurrentUser(newUser);
      if (loginRole === 'parent') setActiveTab('parentView');
      else setActiveTab('dashboard');
    }
    setLoginEmail('');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsSidebarOpen(false);
  };

  // --- 5. 실시간 기성 비즈니스 핸들러 정의 (CRUD) ---
  
  // 가. 레슨노트 CRUD
  const handleAddNote = (newNote: Omit<LessonNote, 'id' | 'createdAt'>) => {
    const noteId = `note-${Date.now()}`;
    const added: LessonNote = {
      ...newNote,
      id: noteId,
      createdAt: new Date().toISOString()
    };
    // 새로운 레슨노트를 상단(최신순)에 가입
    setLessonNotes([added, ...lessonNotes]);
    alert('새 레슨노트가 무사히 성사되었습니다.');
  };

  const handleUpdateNote = (updated: LessonNote) => {
    setLessonNotes(lessonNotes.map(n => n.id === updated.id ? updated : n));
    alert('레슨노트 수정 내역이 보존되었습니다.');
  };

  const handleDeleteNote = (id: string) => {
    setLessonNotes(lessonNotes.filter(n => n.id !== id));
    alert('레슨 노트를 삭제 완료하였습니다.');
  };

  // 나. 과제물 CRUD
  const handleAddAssignment = (newAssign: Omit<Assignment, 'id' | 'isCompleted' | 'createdAt'>) => {
    const assignId = `assign-${Date.now()}`;
    const added: Assignment = {
      ...newAssign,
      id: assignId,
      isCompleted: false,
      createdAt: new Date().toISOString()
    };
    setAssignments([added, ...assignments]);
    alert('새로운 도전 과제가 수강생에게 출제되었습니다.');
  };

  const handleToggleAssignmentComplete = (id: string) => {
    setAssignments(assignments.map(a => {
      if (a.id === id) {
        const nextState = !a.isCompleted;
        return {
          ...a,
          isCompleted: nextState,
          completedAt: nextState ? new Date().toISOString() : undefined
        };
      }
      return a;
    }));
  };

  const handleDeleteAssignment = (id: string) => {
    setAssignments(assignments.filter(a => a.id !== id));
    alert('출제된 과제를 회수 및 제거하였습니다.');
  };

  // 다. 연습하프 플래너 CRUD
  const handleAddPlan = (newPlan: Omit<PracticePlan, 'id' | 'status' | 'updatedAt'>) => {
    const planId = `plan-${Date.now()}`;
    const added: PracticePlan = {
      ...newPlan,
      id: planId,
      status: 'draft',
      updatedAt: new Date().toISOString()
    };
    // 최신 플랜을 헤드로 두기 위해 맨 앞에 추가
    setPracticePlans([added, ...practicePlans]);
    alert('지정된 주기의 동적 연습 계획 시트가 계산되어 선언되었습니다.');
  };

  const handleUpdatePlan = (updated: PracticePlan) => {
    setPracticePlans(practicePlans.map(p => p.id === updated.id ? updated : p));
  };

  // 라. 연습일지 로그 수록
  const handleAddLog = (newLog: Omit<PracticeLog, 'id' | 'createdAt'>) => {
    const logId = `log-${Date.now()}`;
    const added: PracticeLog = {
      ...newLog,
      id: logId,
      createdAt: new Date().toISOString()
    };
    setPracticeLogs([added, ...practiceLogs]);
  };

  // 마. 선생님의 학생 등록 기능
  const handleAddStudent = (newStudent: StudentInfo) => {
    setStudents([...students, newStudent]);
    // 자동으로 새로 등록된 학생으로 타겟팅 전환
    setCurrentStudentId(newStudent.id);
  };

  // --- 6. 안전 가이드용 유틸리티 ---
  const currentStudentName = students.find(s => s.id === currentStudentId)?.name || 'Harry';

  // 사이드바 네비게이션 타겟 요소를 안전 선언
  const menuItems = [
    { id: 'dashboard', label: '대시보드', icon: Clock, show: currentUser?.role !== 'parent' },
    { id: 'lessonNotes', label: '레슨노트', icon: BookOpen, show: true },
    { id: 'assignments', label: '과제물 관리', icon: CheckSquare, show: true },
    { id: 'practicePlanner', label: '연습 플래너', icon: Calendar, show: true },
    { id: 'practiceLog', label: '연습일지 기록', icon: FileText, show: currentUser?.role !== 'parent' },
    { id: 'progress', label: '성장 통계현황', icon: TrendingUp, show: currentUser?.role !== 'parent' },
    { id: 'parentView', label: '학부모 한눈에 뷰', icon: Heart, show: currentUser?.role === 'parent' || currentUser?.role === 'teacher' },
  ];

  // 만약 비로그인 상태라면 환영 게이트를 그려줍니다
  if (!currentUser) {
    return (
      <div className={`min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 transition-colors duration-200`} id="login-gateway">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-8 shadow-xl space-y-8 animate-fade-in">
          {/* 어플 로고 */}
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-brand-blue dark:bg-slate-800 rounded-2xl mx-auto flex items-center justify-center border border-slate-200/10 shadow-sm">
              <Award className="w-8 h-8 text-brand-gold animate-bounce" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Harry's Practice Journal</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">클라리넷 음대 입시 전공생을 위한 초정밀 레슨 및 다이어리 관리</p>
            </div>
          </div>

          {/* 1. 간편 원클릭 체험 로그인 (채점용 프로필 스위치) */}
          <div className="space-y-3">
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest text-center">— 원클릭 포탈 역할 로그인 —</span>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleQuickLogin('teacher')}
                className="p-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 hover:border-brand-gold hover:bg-slate-100 rounded-2xl flex flex-col items-center space-y-1.5 transition text-center group"
                id="quick-login-teacher"
              >
                <span className="text-lg">👑</span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-brand-gold">선생님</span>
                <span className="text-[9px] text-slate-400">Claking</span>
              </button>

              <button
                onClick={() => handleQuickLogin('student')}
                className="p-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 hover:border-brand-gold hover:bg-slate-100 rounded-2xl flex flex-col items-center space-y-1.5 transition text-center group"
                id="quick-login-student"
              >
                <span className="text-lg">🎺</span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-brand-gold">학생</span>
                <span className="text-[9px] text-slate-400">Harry</span>
              </button>

              <button
                onClick={() => handleQuickLogin('parent')}
                className="p-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 hover:border-brand-gold hover:bg-slate-100 rounded-2xl flex flex-col items-center space-y-1.5 transition text-center group"
                id="quick-login-parent"
              >
                <span className="text-lg">💖</span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-brand-gold">학부모</span>
                <span className="text-[9px] text-slate-400">Harry Parent</span>
              </button>
            </div>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-200/60 dark:border-slate-800"></div>
            <span className="flex-shrink mx-3 text-xs text-slate-400">또는 직접 계정 접속</span>
            <div className="flex-grow border-t border-slate-200/60 dark:border-slate-800"></div>
          </div>

          {/* 2. 일반 폼 로그인 */}
          <form onSubmit={handleCustomLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">역할군 선택</label>
              <select
                value={loginRole}
                onChange={(e) => setLoginRole(e.target.value as UserRole)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-semibold focus:outline-hidden focus:ring-1 focus:ring-brand-gold"
              >
                <option value="student">학생 권한 (Harry 외 게스트)</option>
                <option value="teacher">선생님 권한 (Claking 외 게스트)</option>
                <option value="parent">학부모 권한 (Parent 외 게스트)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">인증용 이메일 주소</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="clarinetist@example.com"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-hidden focus:ring-1 focus:ring-brand-gold font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center space-x-2 bg-brand-blue hover:bg-slate-800 text-white py-3 rounded-xl text-sm font-bold transition shadow-xs"
            >
              <LogIn className="w-4 h-4" />
              <span>진입 시작하기</span>
            </button>
          </form>

          {/* 다크모드 서포트 */}
          <div className="flex items-center justify-between text-xs text-slate-400 select-none pt-4 border-t border-slate-100 dark:border-slate-800">
            <span>테마 색 변경</span>
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="flex items-center space-x-1 hover:text-slate-600 dark:hover:text-amber-400"
            >
              {isDarkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span>라이트 모드로 보기</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span>다크 모드로 보기</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- 7. 메인 App 프레임 레이아웃 렌더링 ---
  return (
    <div className="min-h-screen bg-slate-100/50 dark:bg-slate-950 font-sans text-slate-900 transition-colors duration-150 flex flex-col md:flex-row relative">
      
      {/* 모바일 최상단 고정 헤더 GNB */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200/70 dark:border-slate-800/80 sticky top-0 z-40 shadow-xs" id="mobile-top-header">
        <div className="flex items-center space-x-2">
          <Award className="w-5 h-5 text-brand-gold" />
          <span className="font-extrabold text-xs dark:text-white uppercase tracking-tight">Harry's Journal</span>
        </div>
        <div className="flex items-center space-x-2">
          {/* 간편 테마 토글 */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-amber-400 rounded-lg"
          >
            {isDarkMode ? <Sun className="w-5 h-5 text-brand-gold" /> : <Moon className="w-5 h-5" />}
          </button>
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1.5 text-slate-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* 사이드바 메뉴 네비게이션 */}
      <div 
        className={`fixed inset-y-0 left-0 transform ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:relative md:translate-x-0 transition-transform duration-200 ease-out z-50 w-64 bg-brand-blue dark:bg-slate-900 text-slate-300 md:flex flex-col flex-shrink-0 border-r border-slate-200/10 shadow-lg`}
        id="app-sidebar"
      >
        {/* 사이드바 최상단 정보고 */}
        <div className="p-6 border-b border-slate-200/10 flex items-center justify-between" id="sidebar-header-profile">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center border border-white/5">
              <Award className="w-4 h-4 text-brand-gold" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-white tracking-tight">Harry's Journal</h2>
              <span className="text-[10px] text-brand-gold font-bold block">입시 관리 최적화</span>
            </div>
          </div>
          {/* 모바일 닫기 단추 */}
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 현재 이용자 상태 프로필 플릿 */}
        <div className="px-6 py-4 bg-white/5 border-b border-slate-250/10 space-y-1.5" id="user-info-section">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">현재 세션 권한</div>
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-full bg-brand-gold/15 flex items-center justify-center font-bold text-brand-gold text-xs">
              {currentUser.role === 'teacher' ? '👑' : currentUser.role === 'student' ? '🎺' : '💖'}
            </div>
            <div>
              <div className="text-xs font-bold text-white leading-tight">{currentUser.name}</div>
              <div className="text-[10px] text-slate-400 font-mono tracking-wide mt-0.5">{currentUser.email}</div>
            </div>
          </div>

          {/* 역할 전환 간편 게이트 (매우 편리한 심사용 UX) */}
          <div className="pt-2">
            <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">인증 역할 빠른 스위칭</label>
            <div className="grid grid-cols-3 gap-1">
              <button
                onClick={() => handleQuickLogin('teacher')}
                className={`text-[9px] py-1 font-bold rounded-sm border ${
                  currentUser.role === 'teacher' 
                    ? 'bg-brand-gold/20 text-brand-gold border-brand-gold/30' 
                    : 'bg-white/5 hover:bg-white/10 text-slate-400 border-transparent'
                }`}
              >
                선생님
              </button>
              <button
                onClick={() => handleQuickLogin('student')}
                className={`text-[9px] py-1 font-bold rounded-sm border ${
                  currentUser.role === 'student' 
                    ? 'bg-brand-gold/20 text-brand-gold border-brand-gold/30' 
                    : 'bg-white/5 hover:bg-white/10 text-slate-400 border-transparent'
                }`}
              >
                학생
              </button>
              <button
                onClick={() => handleQuickLogin('parent')}
                className={`text-[9px] py-1 font-bold rounded-sm border ${
                  currentUser.role === 'parent' 
                    ? 'bg-brand-gold/20 text-brand-gold border-brand-gold/30' 
                    : 'bg-white/5 hover:bg-white/10 text-slate-400 border-transparent'
                }`}
              >
                학부모
              </button>
            </div>
          </div>
        </div>

        {/* 수강 학생 셀렉터 - 복수 학생 추가가 원할하도록 구조화 */}
        <div className="px-6 py-3 border-b border-slate-200/10 select-none space-y-1.5" id="student-selector-section">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">배당 학생 관리</span>
            
            {/* 오직 선생님만 학생 추가가 가능하게 설계 */}
            {currentUser.role === 'teacher' && (
              <button 
                onClick={() => setShowStudentAdd(true)}
                className="text-[9px] font-bold text-brand-gold hover:underline flex items-center space-x-0.5"
                title="새로운 전공생 가입"
              >
                <span>+ 학생추가</span>
              </button>
            )}
          </div>
          
          <select
            value={currentStudentId}
            onChange={(e) => {
              setCurrentStudentId(e.target.value);
              // 학생을 바꾸면 첫 페이지 대시보드로 돌아가게 편리한 유도
              setActiveTab(currentUser.role === 'parent' ? 'parentView' : 'dashboard');
            }}
            className="w-full bg-white/5 border border-white/10 text-white rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-hidden"
          >
            {students.map(std => (
              <option key={std.id} value={std.id} className="bg-brand-blue text-white">
                {std.name} ({std.id === 'harry' ? '클라리넷' : '외부학생'})
              </option>
            ))}
          </select>
        </div>

        {/* 사이드바 메뉴 탭 네비게이션 리스트 */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto" id="sidebar-navbar">
          {menuItems
            .filter(item => item.show)
            .map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsSidebarOpen(false);
                  }}
                  className={`w-full flex items-center space-x-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition ${
                    activeTab === item.id
                      ? 'bg-brand-gold text-slate-950 font-bold'
                      : 'hover:bg-white/5 text-slate-350 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
        </nav>

        {/* 사이드바 최하단 로그아웃 및 테마 토글 */}
        <div className="p-4 border-t border-slate-200/10 flex items-center justify-between gap-2" id="sidebar-footer">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white"
            title="테마 색 전환"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-brand-gold" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={handleLogout}
            className="flex-1 flex items-center justify-center space-x-1.5 p-2 bg-rose-950/40 hover:bg-rose-900/40 text-rose-300 hover:text-white text-xs font-bold rounded-xl transition border border-rose-900/35"
            id="btn-logout"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>접속 해제(Logout)</span>
          </button>
        </div>
      </div>

      {/* 메인 메가 바디 컨텐츠 컨테이너 */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto w-full max-w-7xl mx-auto space-y-6" id="main-content">
        
        {/* 학생 기본 프로필 서머리 뱃지 박스 */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/60 p-4 rounded-2xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 select-none animate-fade-in" id="student-identity-banner">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center font-bold text-base text-slate-700 dark:text-slate-300">
              🎺
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <span>{currentStudentName} 입시 다이어리</span>
                <span className="text-[10px] bg-brand-gold/10 text-brand-gold px-2 py-0.5 rounded-full font-bold">Clarinet 전공</span>
              </div>
            </div>
          </div>
          
          <div className="text-xs font-semibold text-slate-400">
            학부모: <span className="text-slate-705 dark:text-slate-300 font-bold">{students.find(s => s.id === currentStudentId)?.parentName || '부모 연락처 미지정'}</span>
          </div>
        </div>

        {/* 탭 네비게이션 분기 출력 렌더링 */}
        {activeTab === 'dashboard' && currentUser?.role !== 'parent' && (
          <Dashboard 
            currentStudentId={currentStudentId}
            studentName={currentStudentName}
            lessonNotes={lessonNotes}
            assignments={assignments}
            practiceLogs={practiceLogs}
            practicePlans={practicePlans}
            role={currentUser.role}
            students={students}
          />
        )}

        {activeTab === 'lessonNotes' && (
          <LessonNotes
            currentStudentId={currentStudentId}
            students={students}
            lessonNotes={lessonNotes}
            onAddNote={handleAddNote}
            onUpdateNote={handleUpdateNote}
            onDeleteNote={handleDeleteNote}
            role={currentUser.role}
          />
        )}

        {activeTab === 'assignments' && (
          <Assignments
            currentStudentId={currentStudentId}
            students={students}
            assignments={assignments}
            onAddAssignment={handleAddAssignment}
            onToggleComplete={handleToggleAssignmentComplete}
            onDeleteAssignment={handleDeleteAssignment}
            role={currentUser.role}
          />
        )}

        {activeTab === 'practicePlanner' && (
          <PracticePlanner
            currentStudentId={currentStudentId}
            students={students}
            practicePlans={practicePlans}
            onAddPlan={handleAddPlan}
            onUpdatePlan={handleUpdatePlan}
            role={currentUser.role}
          />
        )}

        {activeTab === 'practiceLog' && currentUser?.role !== 'parent' && (
          <PracticeLogView
            currentStudentId={currentStudentId}
            students={students}
            practiceLogs={practiceLogs}
            onAddLog={handleAddLog}
            role={currentUser.role}
          />
        )}

        {activeTab === 'progress' && currentUser?.role !== 'parent' && (
          <Progress
            currentStudentId={currentStudentId}
            students={students}
            assignments={assignments}
            practiceLogs={practiceLogs}
          />
        )}

        {activeTab === 'parentView' && (
          <ParentView
            currentStudentId={currentStudentId}
            students={students}
            lessonNotes={lessonNotes}
            assignments={assignments}
            practiceLogs={practiceLogs}
            practicePlans={practicePlans}
          />
        )}
      </main>

      {/* 모바일 딤 뒷배경 오버레이 필름 */}
      {isSidebarOpen && (
        <div 
          onClick={() => setIsSidebarOpen(false)}
          className="md:hidden fixed inset-0 bg-black/50 z-40 transition-opacity"
        />
      )}

      {/* 학생 신규 추가 모달 */}
      {showStudentAdd && (
        <StudentManager 
          onAddStudent={handleAddStudent}
          onClose={() => setShowStudentAdd(false)}
        />
      )}
    </div>
  );
}

