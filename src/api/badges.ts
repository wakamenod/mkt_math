import { supabase } from "../lib/supabase";
import type { Badge, NewBadge } from "../types/domain";

/** 獲得済みのバッジ。取った時点の名前と日付を焼き付けてある。 */
export async function fetchAllBadges(): Promise<Badge[]> {
  const { data, error } = await supabase
    .from("badges")
    .select("*")
    .order("earned_on");
  if (error) throw error;
  return data ?? [];
}

/**
 * バッジを記録する。すでに持っているものは黙って捨てる。
 * 一生に1回なので badge_id そのものが unique。
 */
export async function insertBadges(rows: NewBadge[]) {
  if (rows.length === 0) return;
  const { error } = await supabase
    .from("badges")
    .upsert(rows, { onConflict: "badge_id", ignoreDuplicates: true });
  if (error) throw error;
}
