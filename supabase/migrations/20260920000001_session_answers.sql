-- 小問（(1)(2)(3)…）ごとの正誤。
--
-- sessions の列として持ち、別テーブルにはしない。小問は1回の学習に閉じた付属物で、
-- 単独で参照されることがなく、むしろ correct_count と整合していないと壊れるため。
-- 講義ビデオを別テーブルにしたのは「混ざると壊れる」からだったが、小問は逆に
-- 「一緒にないと壊れる」。同じ行に置けば下の CHECK とトリガで整合を強制できる。
--
-- 形: [{"label":"(1)","correct":true}, {"label":"(2)","correct":false}, ...]
-- null は「小問単位の記録なし」。問題文を起こしていない大分類（代数2以降）や
-- この機能より前の記録がこれにあたるので、null は今後も正常な状態であり続ける。
--
-- label を焼き付けるのは problem_count_snapshot と同じ理由。表示用データ
-- (src/content/problems.ts) は後から編集されうるので、番号だけを頼りにすると
-- 過去の「(3)を間違えた」が別の問題を指すようになってしまう。

alter table public.sessions add column answers jsonb;

-- 配列であること・各要素が {correct: boolean, label?: string} であること。
-- CHECK にはサブクエリを書けないので IMMUTABLE 関数に逃がす。
create or replace function public.answers_are_valid(answers jsonb)
returns boolean language sql immutable as $$
  select jsonb_typeof(answers) = 'array'
     and not exists (
       select 1 from jsonb_array_elements(answers) e
        where jsonb_typeof(e) <> 'object'
           or jsonb_typeof(e -> 'correct') <> 'boolean'
           or (e ? 'label' and jsonb_typeof(e -> 'label') <> 'string')
     )
$$;

create or replace function public.answers_correct_count(answers jsonb)
returns integer language sql immutable as $$
  select count(*)::int
    from jsonb_array_elements(coalesce(answers, '[]'::jsonb)) e
   where (e ->> 'correct')::boolean
$$;

-- 小問の数は、その時点の問題数（分母）と必ず一致する。
alter table public.sessions add constraint sessions_answers_shape check (
  answers is null or (
    public.answers_are_valid(answers)
    and jsonb_array_length(answers) = problem_count_snapshot
  )
);

-- 正解数は答えから導出する。二か所に同じ事実を持つと必ずずれるため、
-- answers があるときは correct_count の入力値を信用しない。
-- これにより既存の集計（分子は correct_count）はそのまま正しく動き続ける。
create or replace function public.sync_correct_count() returns trigger
language plpgsql as $$
begin
  if new.answers is not null then
    new.correct_count := public.answers_correct_count(new.answers);
  end if;
  return new;
end $$;

create trigger sessions_sync_correct_count
  before insert or update on public.sessions
  for each row execute function public.sync_correct_count();

-- 既存の記録のうち「全問正解」の回だけ、全部○として埋める。
-- 間違いを含む回は、どれを間違えたか分からないので null のままにする
-- （適当に埋めると記録が嘘になる。表示上は「—」になるが、それが事実）。
-- label は入れない。表示時に src/content/problems.ts の現在の並びから補われる。
update public.sessions s
   set answers = (
     select jsonb_agg(jsonb_build_object('correct', true))
       from generate_series(1, s.problem_count_snapshot)
   )
 where s.answers is null
   and s.correct_count = s.problem_count_snapshot;
