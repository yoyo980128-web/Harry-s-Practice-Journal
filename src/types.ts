/**
 * Harry's Practice Journal - Data Types
 */

export type UserRole = 'teacher' | 'student' | 'parent';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  instrument?: string;
  targetSchool?: string;
}

export interface StudentInfo {
  id: string;
  name: string;
  instrument: string;
  targetSchool: string;
  memo: string;
  parentName: string;
}

export interface LessonNote {
  id: string;
  studentId: string;
  lessonDate: string; // YYYY-MM-DD
  content: string; // 레슨 내용
  improvements: string; // 개선사항
  teacherMemo: string; // 선생님 메모 (학부모에게는 노출되거나 안 될 수 있음 - 요구사항상 학부모가 레슨노트 조회 시 모든 내용 읽기 가능하지만 피드백은 따로 있을 수도 있는데, 일단 전체 조회)
  nextLessonDate: string; // 다음 레슨 날짜
  createdAt: string;
}

export interface Assignment {
  id: string;
  studentId: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  isCompleted: boolean;
  completedAt?: string;
  createdAt: string;
}

export type PlannerStatus = 'draft' | 'pending_review' | 'approved' | 'revision_requested'; // 작성중, 검토요청, 승인완료, 수정요청

export interface DailyPlan {
  date: string; // YYYY-MM-DD
  tasks: string; // "롱톤 20분", "모차르트 협주곡" 등
  isCompleted: boolean; // 완료 여부
}

export interface PracticePlan {
  id: string;
  studentId: string;
  lessonDate: string; // 시작 날짜
  nextLessonDate: string; // 종료 날짜 (다음 레슨 날짜)
  status: PlannerStatus;
  comment?: string; // 선생님의 수정요청 또는 승인 시 코멘트
  dailyPlans: DailyPlan[]; // 날짜별 연습 계획 리스트
  updatedAt: string;
}

export interface PracticeLog {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  durationMinutes: number; // 연습시간 (분)
  content: string; // 연습 내용
  feeling: string; // 느낀 점
  createdAt: string;
}
