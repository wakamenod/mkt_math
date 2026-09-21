import { STAT_LABELS, type DailyQuest } from "../../stats/quest";

/**
 * 本日のしれん。
 *
 * 「受ける」ボタンは置かない。3つ並べておいて、達成したら勝手にチェックが付く。
 * どれを狙うかを本人が決めるのが選択で、アプリは宣言を記録しない
 * （受けたのに達成できなかった、という後ろ向きな記録を残さないため）。
 *
 * ドット文字（.display）は ASCII の箇所にだけ使う。しれんの名前や
 * ステータス名は日本語なので通常のフォントで出す。
 */
export function DailyQuests({ quests }: { quests: DailyQuest[] }) {
  if (quests.length === 0) return null;
  const done = quests.filter((q) => q.cleared).length;

  return (
    <section className="surface-card p-4">
      <header className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="display text-xs font-bold tracking-widest text-accent">
          TODAY'S QUEST
        </h2>
        <p className="display text-xs text-ink-faint">
          {done} / {quests.length}
        </p>
      </header>

      <ul className="space-y-2">
        {quests.map((quest) => (
          <li
            key={quest.id}
            className={`flex items-center gap-3 rounded-control px-3 py-2 ${
              quest.cleared ? "bg-good/10" : "bg-surface-2"
            }`}
          >
            <span
              aria-hidden
              className={`flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                quest.cleared
                  ? "bg-good text-accent-ink"
                  : "bg-surface-3 text-ink-faint"
              }`}
            >
              {quest.cleared ? "✓" : "?"}
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-ink">{quest.label}</p>
              <p className="text-xs text-ink-soft">{quest.detail}</p>
            </div>

            <span className="shrink-0 text-right">
              <span
                className={`display text-xs font-bold ${
                  quest.cleared ? "text-good" : "text-ink-faint"
                }`}
              >
                +{quest.exp}
              </span>
              <span className="block text-[10px] text-ink-faint">
                {STAT_LABELS[quest.stat]}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
