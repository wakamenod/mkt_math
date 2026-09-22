import type { BadgeSlot } from "../../stats/badges";
import { formatIsoDateJp } from "../../lib/format";

/**
 * バッジの棚。
 *
 * 未獲得のものも影として並べる。何が残っているかが見えないと
 * 「集める」遊びにならないため。条件は隠さずに全部書いておく
 * （狙って取りに行けるほうが、偶然もらうより嬉しい）。
 */
export function BadgeShelf({ badges }: { badges: BadgeSlot[] }) {
  const got = badges.filter((b) => b.earnedOn !== null).length;

  return (
    <div>
      <p className="display mb-3 text-xs text-ink-faint">
        {got} / {badges.length}
      </p>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {badges.map((badge) => {
          const earned = badge.earnedOn !== null;
          return (
            <li
              key={badge.id}
              className={`rounded-control p-3 text-center ${
                earned
                  ? "bg-surface-2 ring-1 ring-accent/40"
                  : "bg-surface-2/50"
              }`}
            >
              <p
                aria-hidden
                className={`text-2xl ${earned ? "" : "opacity-25 grayscale"}`}
              >
                {badge.icon}
              </p>
              <p
                className={`mt-1 text-xs font-bold ${
                  earned ? "text-ink" : "text-ink-faint"
                }`}
              >
                {badge.label}
              </p>
              <p className="mt-0.5 text-[10px] leading-tight text-ink-faint">
                {badge.detail}
              </p>
              {earned && (
                <p className="mt-1 text-[10px] text-accent">
                  {formatIsoDateJp(badge.earnedOn!)}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
