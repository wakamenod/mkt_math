import { describe, expect, it } from "vitest";
import {
  dailyQuests,
  levelFromExp,
  missingQuestClears,
  questProfile,
  rankFromAccuracy,
  streakTitle,
} from "./quest";
import type {
  ExerciseSetWithCategory,
  QuestClear,
  QuestStat,
  SessionWithSet,
} from "../types/domain";

describe("レベル", () => {
  it("経験値0はLV1", () => {
    expect(levelFromExp(0)).toMatchObject({
      level: 1,
      expIntoLevel: 0,
      expForNext: 10,
      progress: 0,
    });
  });

  it("最初のレベルアップは10問", () => {
    expect(levelFromExp(9).level).toBe(1);
    expect(levelFromExp(10).level).toBe(2);
  });

  it("必要量が段々増える（10, 15, 20…）", () => {
    expect(levelFromExp(24).level).toBe(2); // 10+15=25 でLV3
    expect(levelFromExp(25).level).toBe(3);
    expect(levelFromExp(44).level).toBe(3); // 25+20=45 でLV4
    expect(levelFromExp(45).level).toBe(4);
  });

  it("レベル内の進捗を返す", () => {
    const info = levelFromExp(133);
    expect(info.level).toBe(6);
    expect(info.expIntoLevel).toBe(33);
    expect(info.expForNext).toBe(35);
    expect(info.progress).toBeCloseTo(33 / 35);
    expect(info.totalExp).toBe(133);
  });

  it("負の値でも壊れない", () => {
    expect(levelFromExp(-5).level).toBe(1);
  });
});

describe("称号", () => {
  it("正答率から決まる", () => {
    expect(rankFromAccuracy(0.95)).toBe("S");
    expect(rankFromAccuracy(0.8)).toBe("A");
    expect(rankFromAccuracy(0.7)).toBe("B");
    expect(rankFromAccuracy(0.639)).toBe("C");
    expect(rankFromAccuracy(0.2)).toBe("D");
  });

  it("記録がなければハイフン", () => {
    expect(rankFromAccuracy(null)).toBe("-");
  });
});

describe("連続日数の呼び名", () => {
  it("日数で変わる", () => {
    expect(streakTitle(0)).toBe("ぼうけんのはじまり");
    expect(streakTitle(1)).toBe("かけだしぼうけんしゃ");
    expect(streakTitle(19)).toBe("だいけんじゃ");
    expect(streakTitle(40)).toBe("でんせつのけんじゃ");
  });
});

/* ------------------------------------------------------------------ *
 * ステータスとしれん
 * ------------------------------------------------------------------ */

const CAT = { id: "c1", name: "代数1", sort_order: 1 };

let seq = 0;
function session(p: {
  setId?: string;
  number?: number;
  problems: number;
  correct?: number;
  seconds: number;
  date: string;
  answers?: boolean[];
}): SessionWithSet {
  const setId = p.setId ?? "e1";
  const answers =
    p.answers?.map((correct, i) => ({ label: `(${i + 1})`, correct })) ?? null;
  const minute = String(seq++ % 60).padStart(2, "0");
  return {
    id: `s${seq}`,
    exercise_set_id: setId,
    started_at: `${p.date}T01:${minute}:00Z`,
    ended_at: `${p.date}T02:${minute}:00Z`,
    duration_seconds: p.seconds,
    correct_count: answers
      ? answers.filter((a) => a.correct).length
      : (p.correct ?? 0),
    problem_count_snapshot: p.problems,
    note: null,
    created_by: "u1",
    created_at: "",
    updated_at: "",
    study_date: p.date,
    answers,
    exercise_set: {
      id: setId,
      number: p.number ?? 1,
      problem_count: p.problems,
      category: CAT,
    },
  };
}

function exerciseSet(id: string, number: number): ExerciseSetWithCategory {
  return {
    id,
    category_id: CAT.id,
    number,
    title: null,
    problem_count: 5,
    is_active: true,
    created_at: "",
    updated_at: "",
    category: CAT,
  };
}

const SETS = [exerciseSet("e1", 1), exerciseSet("e2", 2)];

function clear(p: {
  date: string;
  id: string;
  stat: QuestStat;
  exp: number;
}): QuestClear {
  return {
    id: `q-${p.date}-${p.id}`,
    quest_date: p.date,
    quest_id: p.id,
    label: "しれん",
    stat: p.stat,
    exp: p.exp,
    session_id: null,
    created_by: "u1",
    created_at: "",
  };
}

describe("ステータスの経験値", () => {
  it("同じ練習問題を繰り返すと「ちから」の入りが減る", () => {
    const one = questProfile(
      [session({ problems: 10, correct: 0, seconds: 600, date: "2026-09-14" })],
      [],
    );
    expect(one.stats.find((s) => s.stat === "power")!.exp).toBe(10);

    const three = questProfile(
      [
        session({ problems: 10, correct: 0, seconds: 600, date: "2026-09-14" }),
        session({ problems: 10, correct: 0, seconds: 600, date: "2026-09-15" }),
        session({ problems: 10, correct: 0, seconds: 600, date: "2026-09-16" }),
      ],
      [],
    );
    // 10 + 5 + 2.5 → 切り捨てて 17
    expect(three.stats.find((s) => s.stat === "power")!.exp).toBe(17);
  });

  it("別の練習問題ならどちらも満額入る", () => {
    const profile = questProfile(
      [
        session({ setId: "e1", problems: 10, seconds: 600, date: "2026-09-14" }),
        session({ setId: "e2", problems: 10, seconds: 600, date: "2026-09-14" }),
      ],
      [],
    );
    expect(profile.stats.find((s) => s.stat === "power")!.exp).toBe(20);
  });

  it("前に間違えた小問を正解すると「かしこさ」が増える", () => {
    const profile = questProfile(
      [
        session({
          problems: 3,
          seconds: 300,
          date: "2026-09-14",
          answers: [true, false, false],
        }),
        session({
          problems: 3,
          seconds: 300,
          date: "2026-09-15",
          answers: [true, true, false],
        }),
      ],
      [],
    );
    // 正解数 1 + 2 に、克服 1 つぶんの +3
    expect(profile.stats.find((s) => s.stat === "wisdom")!.exp).toBe(1 + 2 + 3);
  });

  it("初回は自己ベスト更新にならない", () => {
    const profile = questProfile(
      [session({ problems: 5, correct: 5, seconds: 60, date: "2026-09-14" })],
      [],
    );
    expect(profile.stats.find((s) => s.stat === "speed")!.exp).toBe(0);
  });

  it("速くなっても正答率が低ければ「すばやさ」は入らない", () => {
    const sessions = [
      session({ problems: 5, correct: 5, seconds: 600, date: "2026-09-14" }),
      // 半分の時間だが正答率 40%
      session({ problems: 5, correct: 2, seconds: 300, date: "2026-09-15" }),
    ];
    expect(
      questProfile(sessions, []).stats.find((s) => s.stat === "speed")!.exp,
    ).toBe(0);
  });

  it("正答率を保って速くなれば「すばやさ」が入る", () => {
    const sessions = [
      session({ problems: 5, correct: 5, seconds: 600, date: "2026-09-14" }),
      session({ problems: 5, correct: 5, seconds: 300, date: "2026-09-15" }),
    ];
    expect(
      questProfile(sessions, []).stats.find((s) => s.stat === "speed")!.exp,
    ).toBe(5);
  });

  it("しれんのボーナスは焼き付けた値を足す", () => {
    const sessions = [
      session({ problems: 10, correct: 0, seconds: 600, date: "2026-09-14" }),
    ];
    const profile = questProfile(sessions, [
      // いまの配点が何であろうと、記録された 99 がそのまま効く
      clear({ date: "2026-09-14", id: "pioneer", stat: "power", exp: 99 }),
    ]);
    expect(profile.stats.find((s) => s.stat === "power")!.exp).toBe(10 + 99);
    expect(profile.total.totalExp).toBe(10 + 99);
  });
});

describe("本日のしれん", () => {
  it("履歴がない日は、履歴を要らないしれんだけが出る", () => {
    const quests = dailyQuests([], [], SETS, [], "2026-09-15");
    const ids = quests.map((q) => q.id);
    expect(ids).toContain("perfect");
    expect(ids).toContain("stamina");
    expect(ids).toContain("pioneer"); // 未着手の練習問題は残っている
    expect(ids).not.toContain("revenge"); // 間違えた小問の記録がない
    expect(ids).not.toContain("speed"); // 比べる前回がない
  });

  it("同じ日なら何度計算しても同じ3つが出る", () => {
    const sessions = [
      session({
        problems: 5,
        seconds: 300,
        date: "2026-09-14",
        answers: [true, false, true, true, true],
      }),
    ];
    const a = dailyQuests(sessions, [], SETS, [], "2026-09-15");
    const b = dailyQuests(sessions, [], SETS, [], "2026-09-15");
    expect(a.map((q) => q.id)).toEqual(b.map((q) => q.id));
    expect(a).toHaveLength(3);
  });

  it("達成するとチェックが付く（記録が無くても）", () => {
    const sessions = [
      session({ problems: 5, correct: 5, seconds: 300, date: "2026-09-15" }),
    ];
    const perfect = dailyQuests(sessions, [], SETS, [], "2026-09-15").find(
      (q) => q.id === "perfect",
    );
    expect(perfect?.cleared).toBe(true);
  });

  it("記録があれば、そのとき焼き付けた経験値を見せる", () => {
    const quests = dailyQuests(
      [],
      [],
      SETS,
      [clear({ date: "2026-09-15", id: "perfect", stat: "wisdom", exp: 42 })],
      "2026-09-15",
    );
    const perfect = quests.find((q) => q.id === "perfect");
    expect(perfect).toMatchObject({ cleared: true, exp: 42 });
  });
});

describe("しれんの達成記録", () => {
  it("達成したぶんだけ、まだ無いものを返す", () => {
    const sessions = [
      session({ problems: 5, correct: 5, seconds: 300, date: "2026-09-15" }),
    ];
    const rows = missingQuestClears(sessions, [], SETS, [], "2026-09-15");
    const ids = rows.map((r) => r.quest_id);
    // 全問正解かつ初めて解いた練習問題
    expect(ids).toContain("perfect");
    expect(ids).toContain("pioneer");
    // 20分に届いていない
    expect(ids).not.toContain("stamina");
  });

  it("すでに記録されているものは返さない", () => {
    const sessions = [
      session({ problems: 5, correct: 5, seconds: 300, date: "2026-09-15" }),
    ];
    const existing = [
      clear({ date: "2026-09-15", id: "perfect", stat: "wisdom", exp: 8 }),
    ];
    const ids = missingQuestClears(
      sessions,
      [],
      SETS,
      existing,
      "2026-09-15",
    ).map((r) => r.quest_id);
    expect(ids).not.toContain("perfect");
    expect(ids).toContain("pioneer");
  });

  it("ビデオ視聴だけの日でも、時間のしれんは達成できる", () => {
    const video = {
      id: "v1",
      started_at: "2026-09-15T01:00:00Z",
      ended_at: "2026-09-15T01:30:00Z",
      duration_seconds: 1800,
      note: null,
      created_by: "u1",
      created_at: "",
      updated_at: "",
      study_date: "2026-09-15",
    };
    const ids = missingQuestClears([], [video], SETS, [], "2026-09-15").map(
      (r) => r.quest_id,
    );
    expect(ids).toEqual(["stamina"]);
  });

  it("未来の日付は対象にしない", () => {
    const sessions = [
      session({ problems: 5, correct: 5, seconds: 300, date: "2026-09-20" }),
    ];
    expect(missingQuestClears(sessions, [], SETS, [], "2026-09-15")).toEqual(
      [],
    );
  });
});
