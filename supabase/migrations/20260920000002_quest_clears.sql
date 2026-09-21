-- 「本日のしれん」の達成記録。
--
-- クエストテーマの LV は、これまで sessions から計算するだけの派生値だった。
-- しれんのボーナス経験値もそうしてよかったが、そうすると後から配点や種類を
-- 変えたときに過去の経験値まで変わる。LV が下がって見えるのは、子供に対して
-- いちばんやってはいけないことなので、もらった経験値はここに焼き付ける。
--
-- exp と label を持つのがこのテーブルの要点。problem_count_snapshot や
-- sessions.answers の label と同じ思想で、しれんの配点を変えても、名前を
-- 変えても、廃止しても、過去にもらったものは動かない。
--
-- 書き込みは「その日のしれんを計算し直して、まだ無いぶんだけ入れる」形。
-- unique (quest_date, quest_id) が二重取得を防ぎ、取りこぼしは次の計算で
-- 埋まる（オフラインで失敗しても、記録の本体である sessions さえ残れば直る）。
create table public.quest_clears (
  id uuid primary key default gen_random_uuid(),
  -- JST。sessions.study_date と同じ基準にする
  quest_date date not null,
  quest_id text not null,
  -- 表示名を焼き付ける。しれんを廃止・改名しても履歴が読めるように
  label text not null,
  stat text not null check (stat in ('power', 'wisdom', 'speed')),
  exp integer not null check (exp >= 0),
  -- どの回で達成したか。記録を消しても達成は残す（消したのは記録であって、
  -- その日やったことは事実なので）
  session_id uuid references public.sessions(id) on delete set null,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  unique (quest_date, quest_id)
);

create index quest_clears_date_idx on public.quest_clears (quest_date);

-- RLS は sessions と同じ方針: 閲覧は誰でも、書き込みは認証済みオーナーのみ
alter table public.quest_clears enable row level security;

create policy "public read quest_clears" on public.quest_clears
  for select to anon, authenticated using (true);
create policy "owner insert quest_clears" on public.quest_clears
  for insert to authenticated with check (created_by = auth.uid());
create policy "owner update quest_clears" on public.quest_clears
  for update to authenticated using (created_by = auth.uid()) with check (created_by = auth.uid());
create policy "owner delete quest_clears" on public.quest_clears
  for delete to authenticated using (created_by = auth.uid());
