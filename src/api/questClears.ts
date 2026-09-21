import { supabase } from "../lib/supabase";
import type { NewQuestClear, QuestClear } from "../types/domain";

/**
 * しれんの達成記録。
 * もらった経験値を焼き付けてあるので、あとで配点を変えても過去は動かない。
 */
export async function fetchAllQuestClears(): Promise<QuestClear[]> {
  const { data, error } = await supabase
    .from("quest_clears")
    .select("*")
    .order("quest_date");
  if (error) throw error;
  return data ?? [];
}

/**
 * 達成を書き込む。すでにあるぶんは黙って捨てる。
 * 「その日のしれんを計算し直して、無いものだけ入れる」やり方なので、
 * 同じ達成を何度計算しても二重にならないことがここで担保される。
 */
export async function insertQuestClears(rows: NewQuestClear[]) {
  if (rows.length === 0) return;
  const { error } = await supabase
    .from("quest_clears")
    .upsert(rows, {
      onConflict: "quest_date,quest_id",
      ignoreDuplicates: true,
    });
  if (error) throw error;
}
