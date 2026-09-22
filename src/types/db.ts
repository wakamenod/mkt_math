/**
 * Supabase のスキーマ型。
 * Supabase プロジェクト作成後は
 *   npx supabase gen types typescript --project-id <id> > src/types/db.ts
 * で再生成できる（現状は supabase/migrations と手で揃えたもの）。
 */
export type Json =
  string | number | boolean | null | { [key: string]: Json } | Json[];

type CategoryRow = {
  id: string;
  name: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

type ExerciseSetRow = {
  id: string;
  category_id: string;
  number: number;
  title: string | null;
  problem_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

/**
 * 小問1つぶんの正誤。`sessions.answers` の要素。
 * label は記録した時点の小問番号（"(1)" など）を焼き付けたもの。
 * 記録より前のデータや、後から埋めたものには label が無い。
 */
export type SessionAnswer = {
  label?: string;
  correct: boolean;
};

type SessionRow = {
  id: string;
  exercise_set_id: string;
  started_at: string;
  ended_at: string;
  duration_seconds: number;
  correct_count: number;
  problem_count_snapshot: number;
  note: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  /** JST の生成列。日次集計・ストリークはすべてこれを基準にする。 */
  study_date: string;
  /**
   * 小問ごとの正誤。null は「小問単位の記録なし」。
   * 長さは problem_count_snapshot と一致し、correct_count は
   * DB のトリガでこの配列から導出される（両者はずれない）。
   */
  answers: SessionAnswer[] | null;
};

type VideoSessionRow = {
  id: string;
  started_at: string;
  ended_at: string;
  duration_seconds: number;
  note: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  /** JST の生成列。sessions と同じ基準で日次集計する。 */
  study_date: string;
};

/** しれんが伸ばすステータス。 */
export type QuestStat = "power" | "wisdom" | "speed";

type QuestClearRow = {
  id: string;
  /** JST。sessions.study_date と同じ基準。 */
  quest_date: string;
  quest_id: string;
  /** 達成時点の表示名。しれんを改名・廃止しても履歴が読めるように焼き付ける。 */
  label: string;
  stat: QuestStat;
  /** 達成時点の配点。後から配点を変えても過去の経験値は動かない。 */
  exp: number;
  session_id: string | null;
  created_by: string;
  created_at: string;
};

type BadgeRow = {
  id: string;
  badge_id: string;
  /** 獲得時点の名前。改名・廃止しても手元のバッジは名前を保つ。 */
  label: string;
  /** 獲得した日（JST）。過去から遡って埋めるので今日とは限らない。 */
  earned_on: string;
  created_by: string;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      categories: {
        Row: CategoryRow;
        Insert: Partial<Omit<CategoryRow, "id">> & { name: string };
        Update: Partial<CategoryRow>;
        Relationships: [];
      };
      exercise_sets: {
        Row: ExerciseSetRow;
        Insert: Partial<Omit<ExerciseSetRow, "id">> & {
          category_id: string;
          number: number;
          problem_count: number;
        };
        Update: Partial<ExerciseSetRow>;
        Relationships: [];
      };
      video_sessions: {
        Row: VideoSessionRow;
        Insert: Omit<
          VideoSessionRow,
          | "id"
          | "created_at"
          | "updated_at"
          | "study_date"
          | "created_by"
          | "note"
        > & {
          id?: string;
          created_by?: string;
          note?: string | null;
        };
        Update: Partial<VideoSessionRow>;
        Relationships: [];
      };
      badges: {
        Row: BadgeRow;
        Insert: Omit<BadgeRow, "id" | "created_at" | "created_by"> & {
          id?: string;
          created_by?: string;
        };
        Update: Partial<BadgeRow>;
        Relationships: [];
      };
      quest_clears: {
        Row: QuestClearRow;
        Insert: Omit<
          QuestClearRow,
          "id" | "created_at" | "created_by" | "session_id"
        > & {
          id?: string;
          created_by?: string;
          session_id?: string | null;
        };
        Update: Partial<QuestClearRow>;
        Relationships: [];
      };
      sessions: {
        Row: SessionRow;
        Insert: Omit<
          SessionRow,
          | "id"
          | "created_at"
          | "updated_at"
          | "study_date"
          | "created_by"
          | "note"
          | "answers"
        > & {
          id?: string;
          created_by?: string;
          note?: string | null;
          answers?: SessionAnswer[] | null;
        };
        Update: Partial<SessionRow>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
