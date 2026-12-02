import { describe, expect, it } from "vitest";
import katex from "katex";
// マスタの出どころそのものを読む（写した定数を置くと、写し間違いを検出できない）
import seedDaisu1 from "../../supabase/seed/seed_daisu1.sql?raw";
import seedDaisu2 from "../../supabase/seed/seed_daisu2.sql?raw";
import { PROBLEM_SETS, type Figure } from "./problems";

/**
 * 画面に出す問題文と、記録に使う問題数（DB のマスタ）がずれると、
 * 「5問表示されているのに正解数は0〜6から選ぶ」ような画面ができてしまう。
 * マスタの出どころである seed を読んで、本文の小問数と突き合わせる。
 */
function seedCounts(sql: string): Map<number, number> {
  const counts = new Map<number, number>();
  for (const m of sql.matchAll(/\((\d+),\s*(\d+)\)/g)) {
    counts.set(Number(m[1]), Number(m[2]));
  }
  return counts;
}

/** 大分類ごとの期待値。本文を足したらここにも足す。 */
const CATEGORIES = [
  { name: "代数1", seed: seedDaisu1, lastSet: 22, total: 101 },
  { name: "代数2", seed: seedDaisu2, lastSet: 23, total: 48 },
];

function figureNumbers(figure: Figure): number[] {
  return [
    figure.max ?? 5,
    ...(figure.lines ?? []).flatMap((l) => [l.a, l.b, l.x, l.y]),
    ...(figure.curves ?? []).map((c) => c.k),
    ...(figure.points ?? []).flatMap((p) => [p.x, p.y]),
    ...(figure.segments ?? []).flatMap((s) => [...s.from, ...s.to]),
  ].filter((v): v is number => v !== undefined);
}

describe.each(CATEGORIES)("$name の問題本文", ({ name, seed, lastSet, total }) => {
  const sets = PROBLEM_SETS[name] ?? [];

  it(`練習問題1〜${lastSet}がもれなく1件ずつある`, () => {
    expect(sets.map((s) => s.number)).toEqual(
      Array.from({ length: lastSet }, (_, i) => i + 1),
    );
  });

  it("小問の数が seed の problem_count と一致する", () => {
    const expected = seedCounts(seed);
    for (const set of sets) {
      expect(set.problems.length, `練習問題${set.number}`).toBe(
        expected.get(set.number),
      );
    }
  });

  it(`合計 ${total} 問になる`, () => {
    expect(sets.reduce((n, s) => n + s.problems.length, 0)).toBe(total);
  });

  it("$ の対応が取れていて、答えが空でない", () => {
    for (const set of sets) {
      for (const p of set.problems) {
        for (const [field, text] of Object.entries({
          body: p.body,
          answer: p.answer,
          hint: p.hint ?? "",
        })) {
          const dollars = text.replace(/\\\$/g, "").match(/\$/g)?.length ?? 0;
          expect(
            dollars % 2,
            `練習問題${set.number} ${p.label} の ${field}`,
          ).toBe(0);
        }
        expect(p.answer.trim(), `練習問題${set.number} ${p.label}`).not.toBe("");
      }
    }
  });

  it("すべての数式が KaTeX で描画できる", () => {
    const errors: string[] = [];
    for (const set of sets) {
      const texts = [
        set.prompt ?? "",
        set.note ?? "",
        ...set.problems.flatMap((p) => [p.body, p.answer, p.hint ?? ""]),
      ];
      for (const text of texts) {
        // 偶数番目が数式（$ で割ったときの 1,3,5... 番目）
        text.split("$").forEach((chunk, i) => {
          if (i % 2 === 0) return;
          try {
            katex.renderToString(chunk, { throwOnError: true });
          } catch (e) {
            errors.push(`練習問題${set.number}: ${chunk} — ${String(e)}`);
          }
        });
      }
    }
    expect(errors).toEqual([]);
  });

  /**
   * 図は数値の打ち間違いが見た目に出にくい（NaN は線が消えるだけ）。
   * 範囲外の点は軸の外に描かれて図が読めなくなるので、ここで弾く。
   */
  it("図の数値が有限で、点が目盛りの範囲に収まっている", () => {
    for (const set of sets) {
      for (const p of set.problems) {
        if (!p.figure) continue;
        const where = `練習問題${set.number} ${p.label}`;
        for (const v of figureNumbers(p.figure)) {
          expect(Number.isFinite(v), `${where} に有限でない数がある`).toBe(true);
        }
        const max = p.figure.max ?? 5;
        const coords = [
          ...(p.figure.points ?? []).flatMap((pt) => [pt.x, pt.y]),
          ...(p.figure.segments ?? []).flatMap((s) => [...s.from, ...s.to]),
        ];
        for (const v of coords) {
          expect(Math.abs(v), `${where} の座標 ${v} が範囲外`).toBeLessThanOrEqual(max);
        }
      }
    }
  });
});
