export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          learning_language: string;
          track_id: string | null;
          onboarding_done: boolean;
          streak_days: number;
          last_active_date: string | null;
          total_xp: number;
          created_at: string;
        };
        Insert: {
          id: string;
          display_name: string;
          learning_language?: string;
          track_id?: string | null;
          onboarding_done?: boolean;
          streak_days?: number;
          last_active_date?: string | null;
          total_xp?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string;
          learning_language?: string;
          track_id?: string | null;
          onboarding_done?: boolean;
          streak_days?: number;
          last_active_date?: string | null;
          total_xp?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      tracks: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          icon: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          icon?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          icon?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      paths: {
        Row: {
          id: string;
          language: 'python' | 'cpp';
          track_id: string;
          title: string;
          description: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          language: 'python' | 'cpp';
          track_id: string;
          title: string;
          description?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          language?: 'python' | 'cpp';
          track_id?: string;
          title?: string;
          description?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      lessons: {
        Row: {
          id: string;
          path_id: string;
          title: string;
          difficulty: number;
          order_index: number;
          content_md: string;
          created_at: string;
        };
        Insert: {
          id: string;
          path_id: string;
          title: string;
          difficulty: number;
          order_index: number;
          content_md: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          path_id?: string;
          title?: string;
          difficulty?: number;
          order_index?: number;
          content_md?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      quiz_questions: {
        Row: {
          id: string;
          lesson_id: string;
          question: string;
          code_snippet: string | null;
          options: string[];
          correct_index: number;
          explanation: string | null;
          difficulty: number;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          lesson_id: string;
          question: string;
          code_snippet?: string | null;
          options: string[];
          correct_index: number;
          explanation?: string | null;
          difficulty: number;
          order_index: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          lesson_id?: string;
          question?: string;
          code_snippet?: string | null;
          options?: string[];
          correct_index?: number;
          explanation?: string | null;
          difficulty?: number;
          order_index?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      exercises: {
        Row: {
          id: string;
          lesson_id: string;
          title: string;
          description: string;
          test_cases: {
            input: string;
            expected_output: string;
            is_sample?: boolean;
            note?: string;
          }[];
          hints: string[];
          solution: string | null;
          difficulty: number;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          lesson_id: string;
          title: string;
          description: string;
          test_cases: {
            input: string;
            expected_output: string;
            is_sample?: boolean;
            note?: string;
          }[];
          hints?: string[];
          solution?: string | null;
          difficulty: number;
          order_index: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          lesson_id?: string;
          title?: string;
          description?: string;
          test_cases: {
            input: string;
            expected_output: string;
            is_sample?: boolean;
            note?: string;
          }[];
          hints?: string[];
          solution?: string | null;
          difficulty?: number;
          order_index?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      user_progress: {
        Row: {
          id: string;
          user_id: string;
          path_id: string;
          lesson_id: string;
          status: 'locked' | 'unlocked' | 'completed';
          best_score: number;
          best_xp: number;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          path_id: string;
          lesson_id: string;
          status?: 'locked' | 'unlocked' | 'completed';
          best_score?: number;
          best_xp?: number;
          completed_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          path_id?: string;
          lesson_id?: string;
          status?: 'locked' | 'unlocked' | 'completed';
          best_score?: number;
          best_xp?: number;
          completed_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      user_exercise_completions: {
        Row: {
          id: string;
          user_id: string;
          exercise_id: string;
          completed_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          exercise_id: string;
          completed_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          exercise_id?: string;
          completed_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_display_name_available: {
        Args: { name: string };
        Returns: boolean;
      };
      get_path_lessons_with_status: {
        Args: { p_path_id: string };
        Returns: {
          id: string;
          path_id: string;
          title: string;
          difficulty: number;
          order_index: number;
          status: 'locked' | 'unlocked' | 'completed';
          best_score: number;
        }[];
      };
      get_quiz_questions_for_lesson: {
        Args: { p_lesson_id: string };
        Returns: {
          id: string;
          lesson_id: string;
          question: string;
          code_snippet: string | null;
          options: string[];
          difficulty: number;
          order_index: number;
        }[];
      };
      submit_quiz_answers: {
        Args: {
          p_lesson_id: string;
          p_answers: Json;
        };
        Returns: QuizSubmitResult;
      };
      mark_exercise_completed: {
        Args: { p_exercise_id: string };
        Returns: {
          success: boolean;
          xp_earned: number;
          total_xp: number;
        };
      };
      get_leaderboard_data: {
        Args: { p_period?: string };
        Returns: LeaderboardResponse;
      };
      get_user_profile_summary: {
        Args: Record<string, never>;
        Returns: UserProfileSummary;
      };
      seed_lesson_data: {
        Args: { p_data: Json };
        Returns: Json;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export interface QuizSubmitQuestionResult {
  question_id: string;
  selected_index: number | null;
  is_correct: boolean;
  correct_index: number;
  explanation: string;
}

export interface QuizSubmitResult {
  passed: boolean;
  score_percent: number;
  correct_count: number;
  total_questions: number;
  attempt_xp: number;
  xp_earned: number;
  total_xp: number;
  results: QuizSubmitQuestionResult[];
}

export interface LeaderboardUser {
  rank: number;
  display_name: string;
  xp: number;
  is_me: boolean;
}

export interface LeaderboardResponse {
  top50: LeaderboardUser[];
  my_rank: number;
  my_xp: number;
  my_display_name: string;
}

export interface BadgeItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

export interface PathProgressSummary {
  path_id: string;
  language: 'python' | 'cpp';
  title: string;
  total_lessons: number;
  completed_lessons: number;
}

export interface UserProfileSummary {
  id: string;
  display_name: string;
  total_xp: number;
  streak_days: number;
  created_at: string;
  learning_language: string;
  path_progress: PathProgressSummary[];
  badges: BadgeItem[];
}

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];
export type Track = Database['public']['Tables']['tracks']['Row'];
export type PathItem = Database['public']['Tables']['paths']['Row'];
export type Lesson = Database['public']['Tables']['lessons']['Row'];
export type QuizQuestionClient = {
  id: string;
  lesson_id: string;
  question: string;
  code_snippet: string | null;
  options: string[];
  difficulty: number;
  order_index: number;
};
export type Exercise = Database['public']['Tables']['exercises']['Row'];
export type LessonProgressStatus = {
  id: string;
  path_id: string;
  title: string;
  difficulty: number;
  order_index: number;
  status: 'locked' | 'unlocked' | 'completed';
  best_score: number;
};
