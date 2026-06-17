import { User, StudentInfo, LessonNote, Assignment, PracticePlan, PracticeLog } from './types';

// 초기 사용자 목록
export const INITIAL_USERS: User[] = [
  {
    id: 'claking',
    name: 'Claking',
    role: 'teacher',
    email: 'claking@piano.com'
  },
  {
    id: 'harry',
    name: 'Harry',
    role: 'student',
    email: 'harry@clarinet.com',
    instrument: 'Clarinet',
    targetSchool: '서울대학교 음악대학'
  },
  {
    id: 'parent',
    name: 'Harry Parent',
    role: 'parent',
    email: 'parent@family.com'
  }
];

// 초기 학생 상세 정보
export const INITIAL_STUDENTS: StudentInfo[] = [
  {
    id: 'harry',
    name: 'Harry',
    instrument: 'Clarinet (클라리넷)',
    targetSchool: '서울대학교 음악대학 (입시년도: 2027)',
    memo: '풍부한 소리와 섬세한 톤 표현력이 우수함. 롱톤 호흡 조절과 빠른 텅잉 훈련에 집중 필요.',
    parentName: 'Harry Parent'
  }
];

// 예시 레슨 데이터 (오늘 2026-06-16 기준, 최근 레슨은 2026-06-10, 다음 레슨은 2026-06-17)
export const INITIAL_LESSON_NOTES: LessonNote[] = [
  {
    id: 'note-1',
    studentId: 'harry',
    lessonDate: '2026-06-10',
    content: '모차르트 클라리넷 협주곡 1악장 (Mozart Clarinet Concerto K.622, Mov.1) 전반부 악상 표현 및 핑거링 점검.\n롱톤 불기 훈련시 데크레센도 끝부분 음정이 흔들리지 않도록 복식호흡 지탱력 강화.',
    improvements: '1. 크레센도 시 리드 누르지 않기\n2. 셋잇단음표 구간 박자 밀리지 않게 메트로놈 연습 필수\n3. 도약 구간에서 입술(아부쉬르) 힘 유지',
    teacherMemo: '기초적인 테크닉은 좋으나 입시 수준의 섬세한 다이내믹 포인트를 더 살려야 함. 매일 롱톤 20분 필수 수행 여부 매주 체크할 것.',
    nextLessonDate: '2026-06-17',
    createdAt: '2026-06-10T18:00:00Z'
  },
  {
    id: 'note-0',
    studentId: 'harry',
    lessonDate: '2026-06-03',
    content: '로즈 에튜드(Rose Etudes) 1번, 2번 텅잉 아티큘레이션 점검.\n스타카토가 너무 무겁고 길어지는 경향이 있어 리드 끝을 가볍게 툭 치는 방식으로 텅잉 조정 지시.',
    improvements: '1. 혀끝만 가볍게 대기\n2. 에튜드 2번 슬러와 텅잉 구분 명확하게 할 것',
    teacherMemo: '텅잉 시 턱이 흔들리는 나쁜 버릇이 아직 남아있어 거울을 보고 불게 지속적으로 피드백할 것.',
    nextLessonDate: '2026-06-10',
    createdAt: '2026-06-03T18:00:00Z'
  }
];

// 예시 과제 데이터
export const INITIAL_ASSIGNMENTS: Assignment[] = [
  {
    id: 'assign-1',
    studentId: 'harry',
    title: '모차르트 협주곡 K.622 1악장 템포 116 암보',
    description: '전반부부터 제시부까지 템포 116으로 메트로놈에 맞춰 밀리지 않고 정확한 음정으로 암보 연습할 것. 손가락 힘 빼기.',
    priority: 'high',
    isCompleted: false,
    createdAt: '2026-06-10T19:00:00Z'
  },
  {
    id: 'assign-2',
    studentId: 'harry',
    title: '로즈 에튜드 3번 레가토 표현',
    description: '호흡이 끊어지지 않게 셈여림 곡선을 이쁘게 그리고, 이음줄(Slur) 끝까지 고른 소리가 유지되도록 수련.',
    priority: 'medium',
    isCompleted: true,
    completedAt: '2026-06-14T17:30:00Z',
    createdAt: '2026-06-10T19:00:00Z'
  },
  {
    id: 'assign-3',
    studentId: 'harry',
    title: '매일 롱톤(Long Tone) 스케일 25분',
    description: 'G, C, F Major 스케일 및 F-sharp minor 스케일 포함하여 저음역부터 고음역까지 고르게 호흡 넣기.',
    priority: 'high',
    isCompleted: true,
    completedAt: '2026-06-15T20:00:00Z',
    createdAt: '2026-06-10T19:00:00Z'
  }
];

// 예시 연습계획 (레슨일 2026-06-17 ~ 다음레슨일 2026-06-24 사이 일주일 분량)
export const INITIAL_PRACTICE_PLANS: PracticePlan[] = [
  {
    id: 'plan-1',
    studentId: 'harry',
    lessonDate: '2026-06-17',
    nextLessonDate: '2026-06-24',
    status: 'draft',
    comment: '',
    dailyPlans: [
      { date: '2026-06-18', tasks: '롱톤 저음부 20분 + C, G Major 스케일 텅잉 훈련 10분, 모차르트 1악장 전반부 150마디 암보', isCompleted: false },
      { date: '2026-06-19', tasks: '롱톤 고음부 호흡 유지 15분 + 로즈 에튜드 3번 연습 20분, 모차르트 테크닉 까다로운 부분 느린 템포로 50회 정복', isCompleted: false },
      { date: '2026-06-20', tasks: '전체 연습 40분 (모차르트 미디 반주 음원에 맞춰 연습하여 박자감 기르기), 에튜드 3번 전체 녹음 진행', isCompleted: false },
      { date: '2026-06-21', tasks: '롱톤 스케일 종합 20분 + 도약 음정 거울보고 연습하기(입술 힘 점검), 모차르트 1악장 제시부 완성도 높이기', isCompleted: false },
      { date: '2026-06-22', tasks: '일요일 휴식 겸 가볍게 롱톤 15분과 모차르트 암보 최종 확인', isCompleted: false },
      { date: '2026-06-23', tasks: '레슨 전날 최종 실습 점검 (녹음하여 톤 퀄리티 확인), 모차르트 및 로즈 에튜드 3번 완성도 극대화', isCompleted: false }
    ],
    updatedAt: '2026-06-16T18:00:00Z'
  }
];

// 예시 연습일지 데이터 (과거 30일 중 6월 10일 ~ 6월 16일 기록)
export const INITIAL_PRACTICE_LOGS: PracticeLog[] = [
  {
    id: 'log-1',
    studentId: 'harry',
    date: '2026-06-16',
    durationMinutes: 120,
    content: '모차르트 클라리넷 협주곡 1악장을 메트로놈 110부터 116까지 점진적으로 올려서 암보 연습했습니다. 로즈 에큐드 3번의 프레이징도 다듬었습니다.',
    feeling: '116 템포에서 손가락이 꼬이는 고비가 있었지만, 저녁에 거울을 보니 아부쉬르 모양이 흔들리지 않게 주의하니까 고음역 음정이 한결 편안하게 잘 났습니다.',
    createdAt: '2026-06-16T21:00:00Z'
  },
  {
    id: 'log-2',
    studentId: 'harry',
    date: '2026-06-15',
    durationMinutes: 90,
    content: '롱톤 연습 위주로 약 30분간 저음부 고음부 골고루 세밀하게 연습한 뒤, 로즈 에튜드 3번 레가토 표현을 계속 복습했습니다.',
    feeling: '선생님이 턱을 흔들지 말고 거울을 보고 불라고 하신 피드백을 계속 리마인드하며 연습했습니다. 의식적으로 고치려고 하니 텅잉이 안정적으로 느껴졌습니다.',
    createdAt: '2026-06-15T19:30:00Z'
  },
  {
    id: 'log-3',
    studentId: 'harry',
    date: '2026-06-14',
    durationMinutes: 150,
    content: '모차르트 협주곡 전반부 까다로운 핑거링 구간만 골라서 100회 넘게 슬로우 템포로 연습하고 템포를 올렸습니다.',
    feeling: '많이 불다 보니 검지 손가락에 힘이 들어가고 오른손 엄지가 아팠습니다. 내일은 클라리넷 멜빵을 사용해 무게를 좀 분산시켜 볼 생각입니다.',
    createdAt: '2026-06-14T21:40:00Z'
  },
  {
    id: 'log-4',
    studentId: 'harry',
    date: '2026-06-12',
    durationMinutes: 110,
    content: '에튜드 1번 스타카토 가볍게 터치하는 법 전반부 위주 연습. 리드 끝부분을 가볍게 치는 원리에 집중했습니다.',
    feeling: '호흡을 끊지 않고 텅잉만 가볍게 얹으니 전보다 훨씬 가뿐하고 기분 좋은 스타카토 톤이 나왔습니다.',
    createdAt: '2026-06-12T18:10:00Z'
  },
  {
    id: 'log-5',
    studentId: 'harry',
    date: '2026-06-11',
    durationMinutes: 80,
    content: '기초 롱톤 연습에 대부분의 시간을 쏟았습니다. 소리가 곧게 뻗어나가는지 계속 귀 기울였습니다.',
    feeling: '입술 근육이 약해지면 소리가 퍼지는 것을 느꼈습니다. 규칙적인 연습이 정말 입시에 중요함을 다시 느낍니다.',
    createdAt: '2026-06-11T20:00:00Z'
  }
];

// Helper: 데이터 초기화 및 로컬 스토리지 데이터 동기화
export const loadLocalStorage = <T>(key: string, initialData: T): T => {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(initialData));
    return initialData;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return initialData;
  }
};

export const saveLocalStorage = <T>(key: string, data: T): void => {
  localStorage.setItem(key, JSON.stringify(data));
};
