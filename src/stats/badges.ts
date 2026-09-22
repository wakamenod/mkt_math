import { addDaysIso, todayJst, type IsoDate } from "../lib/date";
import type {
  Badge,
  NewBadge,
  SessionWithSet,
  VideoSession,
} from "../types/domain";

/**
 * バッジ。一生に1回の記念で、取ったら二度と消えない。
 *
 * いまは講義ビデオに当てている。ビデオは正答率に関わらない設計なので、
 * 90分の講義を見てもステータスはほとんど動かず、褒められる場所がなかった。
 * 時間で測るものには時間で報いる。
 *
 * ただし枠組みは問題演習にも広げられるようにしてある（group を見て並べる）。
 * 条件はすべて「その日の終わりの時点での積み上がり」で書く。積み上がりは
 * 減らないので、一度満たした条件があとから外れることがない。
 */

const HOUR = 3600;

export type BadgeGroup = "video" | "practice";

/** その日の終わりの時点での積み上がり。条件はここからだけ読む。 */
export interface BadgeProgress {
  date: IsoDate;
  /** 通算の視聴時間（秒）。 */
  videoSeconds: number;
  /** その日で終わる連続視聴日数。見ていない日は 0。 */
  videoStreak: number;
  /** その日の視聴時間（秒）。 */
  todayVideoSeconds: number;
  /** その日に、講義を見て、かつ問題も解いたか。 */
  videoAndPractice: boolean;
}

export interface BadgeDefinition {
  id: string;
  label: string;
  detail: string;
  /** 絵文字。ドット文字を当てない箇所なので日本語フォントの負担にならない。 */
  icon: string;
  group: BadgeGroup;
  earned: (p: BadgeProgress) => boolean;
}

/** 並び順はそのまま棚の並び順。 */
export const BADGES: BadgeDefinition[] = [
  {
    id: "video_first",
    label: "はじめのいっぽ",
    detail: "はじめて講義ビデオを見た",
    icon: "🎬",
    group: "video",
    earned: (p) => p.videoSeconds > 0,
  },
  {
    id: "video_1h",
    label: "みみをすます",
    detail: "講義ビデオを通算1時間見た",
    icon: "👂",
    group: "video",
    earned: (p) => p.videoSeconds >= HOUR,
  },
  {
    id: "video_5h",
    label: "きき上手",
    detail: "講義ビデオを通算5時間見た",
    icon: "📚",
    group: "video",
    earned: (p) => p.videoSeconds >= 5 * HOUR,
  },
  {
    id: "video_10h",
    label: "けんじゃの弟子",
    detail: "講義ビデオを通算10時間見た",
    icon: "🧙",
    group: "video",
    earned: (p) => p.videoSeconds >= 10 * HOUR,
  },
  {
    id: "video_streak3",
    label: "みっかぼうずじゃない",
    detail: "3日つづけて講義ビデオを見た",
    icon: "🔥",
    group: "video",
    earned: (p) => p.videoStreak >= 3,
  },
  {
    id: "video_marathon",
    label: "いっきみ",
    detail: "1日に60分いじょう講義ビデオを見た",
    icon: "🍿",
    group: "video",
    earned: (p) => p.todayVideoSeconds >= HOUR,
  },
  {
    id: "video_then_practice",
    label: "ならってから解く",
    detail: "同じ日に講義を見て、問題も解いた",
    icon: "⚔️",
    group: "video",
    // 時間を積むだけでは取れない。順番そのものを褒めるためのバッジ。
    earned: (p) => p.videoAndPractice,
  },
];

/**
 * 日ごとの積み上がりを古い順に作る。
 * 連続視聴日数は「前日も見ていたか」で決まるので、日付を飛ばさずに
 * 視聴のあった日だけを順に見て、間が空いたら 1 に戻す。
 */
function progressByDay(
  sessions: SessionWithSet[],
  videos: VideoSession[],
  today: IsoDate,
): BadgeProgress[] {
  const videoByDate = new Map<IsoDate, number>();
  for (const v of videos) {
    if (v.study_date > today) continue;
    videoByDate.set(
      v.study_date,
      (videoByDate.get(v.study_date) ?? 0) + v.duration_seconds,
    );
  }
  const practiceDates = new Set(
    sessions.filter((s) => s.study_date <= today).map((s) => s.study_date),
  );

  const dates = [
    ...new Set([...videoByDate.keys(), ...practiceDates]),
  ].sort();

  let videoSeconds = 0;
  let streak = 0;
  let lastVideoDate: IsoDate | null = null;

  return dates.map((date) => {
    const todayVideoSeconds = videoByDate.get(date) ?? 0;
    if (todayVideoSeconds > 0) {
      streak =
        lastVideoDate !== null && addDaysIso(lastVideoDate, 1) === date
          ? streak + 1
          : 1;
      lastVideoDate = date;
      videoSeconds += todayVideoSeconds;
    }
    return {
      date,
      videoSeconds,
      // 見ていない日は「その日で終わる連続」ではないので 0
      videoStreak: todayVideoSeconds > 0 ? streak : 0,
      todayVideoSeconds,
      videoAndPractice: todayVideoSeconds > 0 && practiceDates.has(date),
    };
  });
}

/** バッジごとの獲得日。まだ取っていないものは入らない。 */
export function badgeEarnDates(
  sessions: SessionWithSet[],
  videos: VideoSession[],
  today: IsoDate = todayJst(),
): Map<string, IsoDate> {
  const earned = new Map<string, IsoDate>();
  for (const progress of progressByDay(sessions, videos, today)) {
    for (const badge of BADGES) {
      if (earned.has(badge.id)) continue;
      if (badge.earned(progress)) earned.set(badge.id, progress.date);
    }
  }
  return earned;
}

/**
 * まだ記録されていないバッジ。
 * 獲得日は記録から遡って決まるので、あとから機能を足しても
 * 「本当に取った日」が残る（全部が今日の日付になったりしない）。
 */
export function missingBadges(
  sessions: SessionWithSet[],
  videos: VideoSession[],
  recorded: Badge[],
  today: IsoDate = todayJst(),
): NewBadge[] {
  const have = new Set(recorded.map((b) => b.badge_id));
  return [...badgeEarnDates(sessions, videos, today)]
    .filter(([id]) => !have.has(id))
    .map(([id, earnedOn]) => ({
      badge_id: id,
      label: BADGES.find((b) => b.id === id)?.label ?? id,
      earned_on: earnedOn,
    }));
}

export interface BadgeSlot {
  id: string;
  label: string;
  detail: string;
  icon: string;
  group: BadgeGroup;
  /** 獲得日。まだなら null（棚には影として並べる）。 */
  earnedOn: IsoDate | null;
}

/**
 * バッジの棚。未獲得のものも並べる。
 * 何が残っているかが見えないと「集める」遊びにならない。
 */
export function badgeShelf(
  sessions: SessionWithSet[],
  videos: VideoSession[],
  recorded: Badge[],
  today: IsoDate = todayJst(),
): BadgeSlot[] {
  const computed = badgeEarnDates(sessions, videos, today);
  return BADGES.map((badge) => {
    const saved = recorded.find((b) => b.badge_id === badge.id);
    return {
      id: badge.id,
      label: saved?.label ?? badge.label,
      detail: badge.detail,
      icon: badge.icon,
      group: badge.group,
      // 記録が書けていなくても、取れていれば取れたものとして見せる
      earnedOn: saved?.earned_on ?? computed.get(badge.id) ?? null,
    };
  });
}
