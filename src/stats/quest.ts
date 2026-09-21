/**
 * クエストテーマ用の派生表示。
 * 記録そのものは一切変えず、既存の集計値から見せ方だけを作る。
 * 表示に使う文字は ASCII に寄せている（ドット文字のサブセットを増やさないため）。
 */

import { todayJst, type IsoDate } from "../lib/date";
import type {
  ExerciseSetWithCategory,
  NewQuestClear,
  QuestClear,
  QuestStat,
  SessionWithSet,
  VideoSession,
} from "../types/domain";

/** LV n → n+1 に必要な問題数。序盤ほど上がりやすくして、続ける気になるようにする。 */
function costForLevel(level: number): number {
  return 10 + (level - 1) * 5;
}

export interface LevelInfo {
  level: number;
  /** 現在のレベル内で貯まっている経験値。 */
  expIntoLevel: number;
  /** 次のレベルまでに必要な経験値。 */
  expForNext: number;
  /** 0..1 の進捗。 */
  progress: number;
  /** 通算の経験値（＝解いた問題数）。 */
  totalExp: number;
}

/** 解いた問題数を経験値とみなしてレベルを求める。 */
export function levelFromExp(totalExp: number): LevelInfo {
  const exp = Math.max(0, Math.floor(totalExp));
  let level = 1;
  let remaining = exp;
  while (remaining >= costForLevel(level)) {
    remaining -= costForLevel(level);
    level++;
  }
  const expForNext = costForLevel(level);
  return {
    level,
    expIntoLevel: remaining,
    expForNext,
    progress: expForNext === 0 ? 0 : remaining / expForNext,
    totalExp: exp,
  };
}

export type Rank = "S" | "A" | "B" | "C" | "D" | "-";

/** 正答率から称号を決める。記録がなければ "-"。 */
export function rankFromAccuracy(accuracy: number | null): Rank {
  if (accuracy === null || !Number.isFinite(accuracy)) return "-";
  if (accuracy >= 0.9) return "S";
  if (accuracy >= 0.8) return "A";
  if (accuracy >= 0.7) return "B";
  if (accuracy >= 0.6) return "C";
  return "D";
}

/** 連続日数に応じた煽り文句。 */
export function streakTitle(streak: number): string {
  if (streak === 0) return "ぼうけんのはじまり";
  if (streak < 3) return "かけだしぼうけんしゃ";
  if (streak < 7) return "みならいけんじゃ";
  if (streak < 14) return "いっしょうまえのけんじゃ";
  if (streak < 30) return "だいけんじゃ";
  return "でんせつのけんじゃ";
}

/* ------------------------------------------------------------------ *
 * ステータス（ちから・かしこさ・すばやさ）
 *
 * 経験値を1本にすると「簡単な問題をたくさん解く」が最も効率のよい遊び方に
 * なってしまう。伸ばし方を3本に分けて、どれを伸ばすか本人が選べるようにする。
 *
 * ちから   … 新しい問題を解く（量）
 * かしこさ … 正解する・間違えた小問を克服する（質）
 * すばやさ … 同じ問題を前より速く解く（伸び）
 *
 * ここも記録は一切変えない派生値。ただし「しれん」のボーナスだけは
 * quest_clears に焼き付けたものを使う（配点を変えても過去が動かないように）。
 * ------------------------------------------------------------------ */

/** 速さを評価する下限。ここを外すと「雑に速く解く」が最適解になる。 */
const SPEED_MIN_ACCURACY = 0.8;
/** 自己ベストを更新したときの経験値。 */
const SPEED_EXP = 5;
/** 前に間違えた小問を正解したときの追加経験値。 */
const COMEBACK_EXP = 3;

export const STAT_LABELS: Record<QuestStat, string> = {
  power: "ちから",
  wisdom: "かしこさ",
  speed: "すばやさ",
};

export const STAT_HINTS: Record<QuestStat, string> = {
  power: "新しい問題を解くと のびる",
  wisdom: "正解と、まちがい直しで のびる",
  speed: "前より速く解けると のびる",
};

export type StatExp = Record<QuestStat, number>;

function emptyExp(): StatExp {
  return { power: 0, wisdom: 0, speed: 0 };
}

/**
 * 同じ練習問題を繰り返すほど「ちから」の入りを減らす。
 * 周回で量を稼げないようにするためだが、やり直し自体は学習として正しいので
 * かしこさ・すばやさは満額のまま残す。「先へ進む」と「やり直す」のどちらにも
 * 伸びる道があるようにするのがこの設計の狙い。
 */
function repeatWeight(attempt: number): number {
  if (attempt <= 1) return 1;
  if (attempt === 2) return 0.5;
  return 0.25;
}

function sessionAccuracy(s: SessionWithSet): number | null {
  return s.problem_count_snapshot === 0
    ? null
    : s.correct_count / s.problem_count_snapshot;
}

function sessionPace(s: SessionWithSet): number | null {
  return s.problem_count_snapshot === 0
    ? null
    : s.duration_seconds / s.problem_count_snapshot;
}

/** 前の記録で × だった小問を、この回で ○ にした数。 */
function comebackCount(
  previous: SessionWithSet | undefined,
  current: SessionWithSet,
): number {
  if (!previous?.answers || !current.answers) return 0;
  return current.answers.reduce(
    (count, answer, i) =>
      answer.correct && previous.answers?.[i]?.correct === false
        ? count + 1
        : count,
    0,
  );
}

interface SessionMark {
  session: SessionWithSet;
  /** その練習問題の何回目か（1 始まり）。 */
  attempt: number;
  comebacks: number;
  /** 1問あたりの自己ベストを更新したか（正答率の下限を満たした回のみ）。 */
  personalBest: boolean;
  /** その回で初めて手を付けた練習問題か。 */
  firstTouch: boolean;
}

/**
 * セッションを古い順に1回ずつ見て、伸びに関わる印を付ける。
 * 「前より速いか」「前に間違えた小問を直したか」はどれも1回前との比較なので、
 * 集計のたびに探し直すのではなく、ここで一度だけ通して決める。
 */
function markSessions(sessions: SessionWithSet[]): SessionMark[] {
  const ordered = [...sessions].sort((a, b) =>
    a.started_at.localeCompare(b.started_at),
  );
  const attempts = new Map<string, number>();
  const bestPace = new Map<string, number>();
  const lastAnswered = new Map<string, SessionWithSet>();

  return ordered.map((session) => {
    const setId = session.exercise_set_id;
    const attempt = (attempts.get(setId) ?? 0) + 1;
    attempts.set(setId, attempt);

    const comebacks = comebackCount(lastAnswered.get(setId), session);
    if (session.answers) lastAnswered.set(setId, session);

    const pace = sessionPace(session);
    const accuracy = sessionAccuracy(session);
    const previousBest = bestPace.get(setId);
    // 初回は「更新」ではない。速さは前の自分と比べたときだけ意味を持たせる。
    const personalBest =
      pace !== null &&
      accuracy !== null &&
      accuracy >= SPEED_MIN_ACCURACY &&
      previousBest !== undefined &&
      pace < previousBest;
    if (pace !== null && (previousBest === undefined || pace < previousBest)) {
      bestPace.set(setId, pace);
    }

    return {
      session,
      attempt,
      comebacks,
      personalBest,
      firstTouch: attempt === 1,
    };
  });
}

/** しれんのボーナスを除いた、記録そのものから決まる経験値。 */
function baseExp(sessions: SessionWithSet[]): StatExp {
  const exp = emptyExp();
  for (const mark of markSessions(sessions)) {
    exp.power += mark.session.problem_count_snapshot * repeatWeight(mark.attempt);
    exp.wisdom += mark.session.correct_count + mark.comebacks * COMEBACK_EXP;
    if (mark.personalBest) exp.speed += SPEED_EXP;
  }
  exp.power = Math.floor(exp.power);
  return exp;
}

/* ------------------------------------------------------------------ *
 * 本日のしれん
 *
 * 毎日3つ出して、達成すればボーナス経験値が入る。受けるボタンは置かない。
 * 「どれを狙うか」を本人が決めるのが選択で、アプリは宣言を記録しない
 * （受けたのに達成できなかった、という後ろ向きな記録を残さないため）。
 *
 * 出せるかどうかの判定は「その日より前の記録」だけで決める。
 * 日中に増えたり消えたりすると、朝に見たしれんが夕方には無い画面になる。
 * ------------------------------------------------------------------ */

export type QuestId = "pioneer" | "revenge" | "speed" | "perfect" | "stamina";

/** 「たいりょくのしれん」の達成ライン。ビデオ視聴も数える。 */
const STAMINA_SECONDS = 20 * 60;
/** 1日に出すしれんの数。 */
const DAILY_QUEST_COUNT = 3;

interface QuestResult {
  /** 達成のきっかけになった回。時間の合計など、回に紐づかないものは null。 */
  sessionId: string | null;
}

interface DayContext {
  date: IsoDate;
  /** その日より前の記録。しれんを出すかどうかはこれだけで決める。 */
  before: SessionWithSet[];
  /** その日の記録に、過去と比べた印を付けたもの。 */
  marks: SessionMark[];
  /** その日の学習時間（ビデオ視聴も含む）。 */
  todaySeconds: number;
  sets: ExerciseSetWithCategory[];
}

export interface QuestDefinition {
  id: QuestId;
  label: string;
  detail: string;
  stat: QuestStat;
  exp: number;
  offerable: (ctx: DayContext) => boolean;
  clearedBy: (ctx: DayContext) => QuestResult | null;
}

function found(mark: SessionMark | undefined): QuestResult | null {
  return mark ? { sessionId: mark.session.id } : null;
}

/** 並び順はそのまま画面の並び順。配点を変えても過去の記録は動かない。 */
export const QUESTS: QuestDefinition[] = [
  {
    id: "pioneer",
    label: "かいたくのしれん",
    detail: "まだ解いていない練習問題に挑戦する",
    stat: "power",
    exp: 8,
    offerable: (ctx) =>
      ctx.sets.some(
        (set) => !ctx.before.some((s) => s.exercise_set_id === set.id),
      ),
    clearedBy: (ctx) => found(ctx.marks.find((m) => m.firstTouch)),
  },
  {
    id: "revenge",
    label: "リベンジのしれん",
    detail: "前に間違えた小問を正解する",
    stat: "wisdom",
    // いちばん配点が高い。間違えた小問を潰すのが学習としていちばん効くため。
    exp: 12,
    offerable: (ctx) =>
      ctx.before.some((s) => s.answers?.some((a) => !a.correct)),
    clearedBy: (ctx) => found(ctx.marks.find((m) => m.comebacks > 0)),
  },
  {
    id: "speed",
    label: "はやさのしれん",
    detail: "同じ問題を前より速く解く（正答率8わり以上）",
    stat: "speed",
    exp: 8,
    offerable: (ctx) => ctx.before.length > 0,
    clearedBy: (ctx) => found(ctx.marks.find((m) => m.personalBest)),
  },
  {
    id: "perfect",
    label: "かんぺきのしれん",
    detail: "どれか1つを全問正解する",
    stat: "wisdom",
    exp: 8,
    offerable: () => true,
    clearedBy: (ctx) =>
      found(
        ctx.marks.find(
          (m) =>
            m.session.problem_count_snapshot > 0 &&
            m.session.correct_count === m.session.problem_count_snapshot,
        ),
      ),
  },
  {
    id: "stamina",
    label: "たいりょくのしれん",
    detail: "今日あわせて20分いじょう学習する",
    stat: "power",
    exp: 5,
    offerable: () => true,
    clearedBy: (ctx) =>
      ctx.todaySeconds >= STAMINA_SECONDS ? { sessionId: null } : null,
  },
];

function dayContext(
  date: IsoDate,
  sessions: SessionWithSet[],
  videos: VideoSession[],
  sets: ExerciseSetWithCategory[],
): DayContext {
  const before = sessions.filter((s) => s.study_date < date);
  // その日の回に付ける印は、過去すべてを踏まえたうえで決める必要がある
  // （「前より速い」の前が、その日より前とは限らないため）。
  const marks = markSessions(
    sessions.filter((s) => s.study_date <= date),
  ).filter((m) => m.session.study_date === date);
  const todaySeconds =
    marks.reduce((a, m) => a + m.session.duration_seconds, 0) +
    videos
      .filter((v) => v.study_date === date)
      .reduce((a, v) => a + v.duration_seconds, 0);
  return { date, before, marks, todaySeconds, sets };
}

/**
 * その日に出すしれんを決める。
 * 乱数は引かない。リロードのたびに違うものが出ると「さっきのしれんが消えた」に
 * なるので、日付から決まる固定の並びにする。
 */
function pickForDay(date: IsoDate, offerable: QuestDefinition[]) {
  if (offerable.length <= DAILY_QUEST_COUNT) return offerable;
  let hash = 0;
  for (let i = 0; i < date.length; i++) {
    hash = (hash * 31 + date.charCodeAt(i)) >>> 0;
  }
  const offset = hash % offerable.length;
  const picked = Array.from(
    { length: DAILY_QUEST_COUNT },
    (_, i) => offerable[(offset + i) % offerable.length],
  );
  // 画面の並びは QUESTS の順に揃える（日によって上下が入れ替わらないように）
  return QUESTS.filter((q) => picked.includes(q));
}

function questsForDay(ctx: DayContext) {
  return pickForDay(
    ctx.date,
    QUESTS.filter((q) => q.offerable(ctx)),
  );
}

export interface DailyQuest {
  id: QuestId;
  label: string;
  detail: string;
  stat: QuestStat;
  /** もらえる経験値。達成済みなら、そのとき焼き付けた値。 */
  exp: number;
  cleared: boolean;
}

/** その日のしれんと達成状況。 */
export function dailyQuests(
  sessions: SessionWithSet[],
  videos: VideoSession[],
  sets: ExerciseSetWithCategory[],
  clears: QuestClear[],
  date: IsoDate = todayJst(),
): DailyQuest[] {
  const ctx = dayContext(date, sessions, videos, sets);
  return questsForDay(ctx).map((quest) => {
    const recorded = clears.find(
      (c) => c.quest_date === date && c.quest_id === quest.id,
    );
    return {
      id: quest.id,
      label: quest.label,
      detail: quest.detail,
      stat: quest.stat,
      exp: recorded?.exp ?? quest.exp,
      // 記録が書けていなくても、達成していれば達成として見せる
      // （書き込みに失敗しても画面が嘘をつかないように）。
      cleared: recorded !== undefined || quest.clearedBy(ctx) !== null,
    };
  });
}

/**
 * まだ記録されていない達成を洗い出す。
 * 記録の本体である sessions から毎回導けるので、書き漏らしは次の計算で埋まる。
 * オフラインで書けなかった日も、あとから自動的に揃う。
 */
export function missingQuestClears(
  sessions: SessionWithSet[],
  videos: VideoSession[],
  sets: ExerciseSetWithCategory[],
  clears: QuestClear[],
  today: IsoDate = todayJst(),
): NewQuestClear[] {
  const recorded = new Set(
    clears.map((c) => `${c.quest_date}\u0000${c.quest_id}`),
  );
  const dates = [
    ...new Set([
      ...sessions.map((s) => s.study_date),
      ...videos.map((v) => v.study_date),
    ]),
  ]
    .filter((d) => d <= today)
    .sort();

  const rows: NewQuestClear[] = [];
  for (const date of dates) {
    const ctx = dayContext(date, sessions, videos, sets);
    for (const quest of questsForDay(ctx)) {
      if (recorded.has(`${date}\u0000${quest.id}`)) continue;
      const result = quest.clearedBy(ctx);
      if (!result) continue;
      rows.push({
        quest_date: date,
        quest_id: quest.id,
        label: quest.label,
        stat: quest.stat,
        exp: quest.exp,
        session_id: result.sessionId,
      });
    }
  }
  return rows;
}

/* ------------------------------------------------------------------ *
 * 冒険者ステータス
 * ------------------------------------------------------------------ */

export interface StatLine {
  stat: QuestStat;
  label: string;
  hint: string;
  exp: number;
  info: LevelInfo;
}

export interface QuestProfile {
  stats: StatLine[];
  /** 3本の合計から決まる総合レベル。 */
  total: LevelInfo;
}

/**
 * ステータス3本と総合レベル。
 * 基礎値は記録から計算し、しれんのボーナスだけは焼き付けた値を足す。
 * こうしておけば、あとで配点を変えても過去にもらった経験値は動かない
 * （LV が下がって見えることがない）。
 */
export function questProfile(
  sessions: SessionWithSet[],
  clears: QuestClear[],
): QuestProfile {
  const exp = baseExp(sessions);
  for (const clear of clears) {
    if (clear.stat in exp) exp[clear.stat] += clear.exp;
  }
  const stats = (Object.keys(STAT_LABELS) as QuestStat[]).map((stat) => ({
    stat,
    label: STAT_LABELS[stat],
    hint: STAT_HINTS[stat],
    exp: exp[stat],
    info: levelFromExp(exp[stat]),
  }));
  return {
    stats,
    total: levelFromExp(exp.power + exp.wisdom + exp.speed),
  };
}
