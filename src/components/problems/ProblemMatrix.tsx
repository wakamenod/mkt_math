import type { ProblemSet } from "../../content/problems";
import type { ProblemStat } from "../../stats/selectors";
import { formatRate } from "../../lib/format";
import { MathText } from "../math/MathText";
import { EmptyState } from "../ui";

/**
 * 小問 × 回の ○× 表。
 *
 * 「どこでつまずいているか」は練習問題単位の正答率では見えない。
 * 縦に小問、横に回を並べると、いつも間違える小問（行が × ばかり）と
 * 直った小問（× のあとに ○ が続く）がそのまま模様として出る。
 *
 * 小問を記録していない回は列に出さない。正解数しか分からない回を
 * 「—」で並べても、表が伸びるだけで読めるものが増えないため。
 */

function Cell({ correct }: { correct: boolean | undefined }) {
  if (correct === undefined)
    return <span className="text-ink-faint">·</span>;
  return (
    <span className={correct ? "text-good" : "text-bad"}>
      {correct ? "○" : "×"}
    </span>
  );
}

export function ProblemMatrix({
  set,
  stats,
}: {
  /** 問題文。起こしていない大分類では null になり、番号だけの表になる。 */
  set: ProblemSet | null;
  stats: ProblemStat[];
}) {
  if (stats.length === 0) {
    return (
      <EmptyState
        title="まだ小問ごとの記録がありません"
        hint="次に解いたときの答え合わせから記録されます"
      />
    );
  }

  const attempts = [
    ...new Set(stats.flatMap((s) => s.attempts.map((a) => a.attempt))),
  ].sort((a, b) => a - b);

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-max text-sm">
        <thead>
          <tr className="text-xs font-semibold text-ink-soft">
            <th className="sticky left-0 z-10 bg-surface py-1 pr-3 text-left">
              小問
            </th>
            {attempts.map((n) => (
              <th key={n} className="tnum w-8 px-1 py-1 text-center">
                {n}
              </th>
            ))}
            <th className="py-1 pl-3 text-right">正答率</th>
          </tr>
        </thead>
        <tbody>
          {stats.map((s) => {
            const problem = set?.problems[s.index];
            const label = s.label ?? problem?.label ?? `${s.index + 1}`;
            const byAttempt = new Map(
              s.attempts.map((a) => [a.attempt, a.correct]),
            );
            return (
              <tr key={s.index} className="border-t border-line">
                <th className="sticky left-0 z-10 max-w-[13rem] bg-surface py-1.5 pr-3 text-left font-normal">
                  <span className="tnum mr-2 text-xs font-semibold text-ink-faint">
                    {label}
                  </span>
                  {problem && (
                    <span className="inline-block max-w-[9rem] overflow-hidden align-bottom text-xs text-ink-soft">
                      <MathText className="block whitespace-nowrap leading-normal">
                        {problem.body}
                      </MathText>
                    </span>
                  )}
                </th>
                {attempts.map((n) => (
                  <td key={n} className="px-1 py-1.5 text-center">
                    <Cell correct={byAttempt.get(n)} />
                  </td>
                ))}
                <td className="tnum py-1.5 pl-3 text-right text-xs text-ink-soft">
                  {formatRate(s.accuracy)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
