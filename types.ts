export enum QuestionCategory {
  LEADERSHIP = 'LEADERSHIP',
  TEAM_BUILDING = 'TEAM_BUILDING'
}

export interface Question {
  id: number;
  text: string;
  category: QuestionCategory;
}

export interface UserInfo {
  name: string;
  email: string;
  phone?: string;
}

export interface AssessmentSubmission {
  userInfo: UserInfo;
  answers: Record<number, string>; // questionId -> "Yes" | "No"
}

export interface AssessmentResult {
  recommendation: string;
  details: string;
}

export enum Step {
  USER_INFO = 0,
  ASSESSMENT = 1,
  PROCESSING = 2,
  RESULT = 3,
}