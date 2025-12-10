import { Question, QuestionCategory } from './types';

export const QUESTIONS: Question[] = [
  {
    id: 1,
    text: "Do you often prefer making decisions independently rather than consulting others?",
    category: QuestionCategory.LEADERSHIP
  },
  {
    id: 2,
    text: "Do you find it difficult to delegate tasks to others?",
    category: QuestionCategory.LEADERSHIP
  },
  {
    id: 3,
    text: "Do you thrive when working in groups rather than alone?",
    category: QuestionCategory.LEADERSHIP // Per prompt interpretation grouping 1-4
  },
  {
    id: 4,
    text: "Do you struggle to resolve conflicts between team members?",
    category: QuestionCategory.LEADERSHIP // Per prompt interpretation grouping 1-4
  },
  {
    id: 5,
    text: "Do you prefer setting long-term goals and organizing steps to achieve them?",
    category: QuestionCategory.TEAM_BUILDING // Per prompt interpretation grouping 5-8
  },
  {
    id: 6,
    text: "Do you often avoid taking charge even when a group lacks direction?",
    category: QuestionCategory.TEAM_BUILDING // Per prompt interpretation grouping 5-8
  },
  {
    id: 7,
    text: "Do you enjoy motivating others to achieve shared objectives?",
    category: QuestionCategory.TEAM_BUILDING
  },
  {
    id: 8,
    text: "Do you find structured group activities draining rather than energizing?",
    category: QuestionCategory.TEAM_BUILDING
  }
];

export const ANSWER_OPTIONS = ["Yes", "No"];