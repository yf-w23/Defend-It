export type Locale = "zh" | "en";

export type Theme = "light" | "dark";

export type DocumentRole =
  | "student_work"
  | "assignment_prompt"
  | "rubric"
  | "course_material"
  | "previous_feedback";

export type DefenseStyle =
  | "friendly_ta"
  | "strict_professor"
  | "interviewer"
  | "brutal_followup";

export type SessionStatus =
  | "created"
  | "analyzing"
  | "ready"
  | "in_progress"
  | "completed";

export interface Session {
  id: string;
  user_id: string;
  title: string;
  defense_style: DefenseStyle;
  status: SessionStatus;
  readiness_score: number | null;
  confidence_level: string | null;
  locale: Locale;
  current_question_index: number;
  created_at: string;
  updated_at: string;
}

export interface DocumentRecord {
  id: string;
  user_id: string;
  session_id: string | null;
  filename: string;
  storage_path: string;
  file_size: number;
  file_type: string;
  document_role: DocumentRole;
  status: string;
  word_count: number | null;
  chunk_count: number | null;
}

export interface PlannedQuestion {
  id?: string;
  question: string;
  purpose: string;
  source: string;
  difficulty: "basic" | "medium" | "hard";
  concepts_tested: string[];
  skills_tested: string[];
  expected_answer_elements: string[];
  follow_up_strategy: string;
}

export interface PreAnalysis {
  main_topic: string;
  assignment_requirements: string[];
  course_concepts_detected: string[];
  likely_weak_spots: string[];
  summary: string;
}

export interface AnswerEvaluation {
  answer_quality: {
    correctness: number;
    specificity: number;
    mechanism: number;
    rubric_alignment: number;
    course_grounding: number;
  };
  feedback: string;
  needs_follow_up: boolean;
  follow_up_question?: string;
  weakness_tags: string[];
}

export interface DefenseReport {
  overall_readiness: number;
  confidence: "low" | "medium" | "high";
  strong_areas: string[];
  weak_areas: string[];
  review_before_submitting: string[];
  suggested_next_practice: string[];
  dimension_scores: Record<string, number>;
}

export interface ApiKeySettings {
  provider: string;
  llm_base_url: string;
  llm_model: string;
  has_key: boolean;
  masked_key?: string;
  locale?: Locale;
  theme?: Theme;
}

export interface DashboardData {
  sessions: Session[];
  weakSpots: Array<{ weakness_tag: string; count: number; last_seen_at: string }>;
  recommendations: string[];
}
