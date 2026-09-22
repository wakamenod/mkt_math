import { describe, expect, it } from "vitest";
import { BADGES, badgeEarnDates, badgeShelf, missingBadges } from "./badges";
import type { Badge, SessionWithSet, VideoSession } from "../types/domain";

const CAT = { id: "c1", name: "代数1", sort_order: 1 };

function video(date: string, minutes: number): VideoSession {
  return {
    id: `v-${date}-${minutes}`,
    started_at: `${date}T02:00:00Z`,
    ended_at: `${date}T03:00:00Z`,
    duration_seconds: minutes * 60,
    note: null,
    created_by: "u1",
    created_at: "",
    updated_at: "",
    study_date: date,
  };
}

function practice(date: string): SessionWithSet {
  return {
    id: `p-${date}`,
    exercise_set_id: "e1",
    started_at: `${date}T01:00:00Z`,
    ended_at: `${date}T01:10:00Z`,
    duration_seconds: 600,
    correct_count: 4,
    problem_count_snapshot: 5,
    note: null,
    created_by: "u1",
    created_at: "",
    updated_at: "",
    study_date: date,
    answers: null,
    exercise_set: { id: "e1", number: 1, problem_count: 5, category: CAT },
  };
}

function badge(id: string, label: string, earnedOn: string): Badge {
  return {
    id: `b-${id}`,
    badge_id: id,
    label,
    earned_on: earnedOn,
    created_by: "u1",
    created_at: "",
  };
}

describe("バッジ", () => {
  it("初めて見た日に「はじめのいっぽ」が付く", () => {
    const earned = badgeEarnDates([], [video("2026-09-14", 10)], "2026-09-20");
    expect(earned.get("video_first")).toBe("2026-09-14");
  });

  it("獲得日は「本当に取った日」で、計算した日ではない", () => {
    const earned = badgeEarnDates(
      [],
      [video("2026-09-10", 60), video("2026-09-11", 10)],
      "2026-09-20",
    );
    // 60分に届いたのは初日
    expect(earned.get("video_marathon")).toBe("2026-09-10");
    expect(earned.get("video_1h")).toBe("2026-09-10");
  });

  it("通算時間は日をまたいで積み上がる", () => {
    const earned = badgeEarnDates(
      [],
      [video("2026-09-14", 30), video("2026-09-15", 30)],
      "2026-09-20",
    );
    expect(earned.get("video_1h")).toBe("2026-09-15");
    expect(earned.has("video_marathon")).toBe(false); // 1日60分は満たしていない
  });

  it("連続視聴は間が空くと数え直しになる", () => {
    const broken = badgeEarnDates(
      [],
      [video("2026-09-14", 10), video("2026-09-16", 10), video("2026-09-17", 10)],
      "2026-09-20",
    );
    expect(broken.has("video_streak3")).toBe(false);

    const kept = badgeEarnDates(
      [],
      [video("2026-09-15", 10), video("2026-09-16", 10), video("2026-09-17", 10)],
      "2026-09-20",
    );
    expect(kept.get("video_streak3")).toBe("2026-09-17");
  });

  it("「ならってから解く」は同じ日に両方やったときだけ", () => {
    const apart = badgeEarnDates(
      [practice("2026-09-14")],
      [video("2026-09-15", 10)],
      "2026-09-20",
    );
    expect(apart.has("video_then_practice")).toBe(false);

    const sameDay = badgeEarnDates(
      [practice("2026-09-15")],
      [video("2026-09-15", 10)],
      "2026-09-20",
    );
    expect(sameDay.get("video_then_practice")).toBe("2026-09-15");
  });

  it("未来の記録は数えない", () => {
    const earned = badgeEarnDates([], [video("2026-09-25", 90)], "2026-09-20");
    expect(earned.size).toBe(0);
  });

  it("すでに記録されているバッジは返さない", () => {
    const videos = [video("2026-09-14", 10)];
    const have = [badge("video_first", "はじめのいっぽ", "2026-09-14")];
    const ids = missingBadges([], videos, have).map((b) => b.badge_id);
    expect(ids).not.toContain("video_first");
  });

  it("棚には未獲得も並び、獲得済みには日付が付く", () => {
    const shelf = badgeShelf(
      [],
      [video("2026-09-14", 10)],
      [badge("video_first", "むかしの名前", "2026-09-14")],
      "2026-09-20",
    );
    expect(shelf).toHaveLength(BADGES.length);
    const first = shelf.find((b) => b.id === "video_first")!;
    // 記録があれば、そのとき焼き付けた名前を使う
    expect(first).toMatchObject({
      label: "むかしの名前",
      earnedOn: "2026-09-14",
    });
    expect(shelf.find((b) => b.id === "video_10h")!.earnedOn).toBeNull();
  });
});
