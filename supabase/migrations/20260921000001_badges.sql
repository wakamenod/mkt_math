-- バッジ（一生に1回の記念）。
--
-- 講義ビデオは正答率に関わらないので、褒められる場所がほとんどなかった。
-- 90分の講義を見た日でも LV はほとんど動かない（ステータスは sessions しか
-- 見ないため）。時間で測るものには時間で報いる場としてバッジを置く。
--
-- 通算時間で決まるバッジは本来単調（時間は減らない）なので毎回計算し直しても
-- 消えないが、あとで閾値を変えた瞬間に剥がれる。取ったバッジが消えるのは
-- LV が下がるのと同じ事故なので、quest_clears と同じく label と日付を焼き付ける。
--
-- quest_clears とは別のテーブルにする。あちらは「1日1回」が鍵で、
-- こちらは「一生に1回」。unique の形が違うものを同居させない。
create table public.badges (
  id uuid primary key default gen_random_uuid(),
  -- 'video_first' などの識別子。一生に1回なのでこれ自体が unique
  badge_id text not null unique,
  -- 獲得時点の名前。あとで改名・廃止しても手元のバッジは名前を保つ
  label text not null,
  -- 獲得した日（JST）。過去の記録から遡って埋めるので、今日とは限らない
  earned_on date not null,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now()
);

create index badges_earned_on_idx on public.badges (earned_on);

-- RLS は sessions と同じ方針: 閲覧は誰でも、書き込みは認証済みオーナーのみ
alter table public.badges enable row level security;

create policy "public read badges" on public.badges
  for select to anon, authenticated using (true);
create policy "owner insert badges" on public.badges
  for insert to authenticated with check (created_by = auth.uid());
create policy "owner update badges" on public.badges
  for update to authenticated using (created_by = auth.uid()) with check (created_by = auth.uid());
create policy "owner delete badges" on public.badges
  for delete to authenticated using (created_by = auth.uid());
