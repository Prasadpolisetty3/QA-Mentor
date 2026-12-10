export type HealthResponse = {
  status: "ok" | string;
  database: "not_checked" | string;
};

export type DashboardResponse = {
  programme_day: number;
  daily_target_hours: number;
  completed_topics: number;
  total_topics: number;
  overall_progress: number;
  shared_completed: number;
  next_topic: null | { id: string; day: number; title: string; domain: string };
  recent_attempts: Array<{
    topic_id: string;
    score: number;
    passed: boolean;
    created_at: string;
  }>;
  database: string;
};

export type AssessmentQuestion = {
  question: string;
  options: string[];
};

export type AssessmentResponse = {
  topic_id: string;
  variant: number;
  pass_mark: 100;
  questions: AssessmentQuestion[];
};

export type AssessmentSubmission = {
  answers: number[];
  variant: number;
};

export type AssessmentResult = {
  attempt_id: string;
  score: number;
  pass_mark: 100;
  passed: boolean;
  feedback: Array<{
    question: string;
    skill?: string;
    correct: boolean;
    explanation: string;
  }>;
  progress_status: string;
};

export type PracticeFeedback = {
  criterion: string;
  passed: boolean;
  weight: number;
  guidance: string;
};

export type PracticeResult = {
  score: number;
  pass_mark: 100;
  passed: boolean;
  feedback: PracticeFeedback[];
  attempt_id: string;
  topic_id: string | null;
  execution_note: string | null;
  query_error: string | null;
};
