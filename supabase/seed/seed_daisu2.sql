-- 代数2（中２数学 代数全解説）の練習問題 23件（合計 48 問）。
--
-- 問題数はここに書く。管理画面からも足せるが、マスタを DB にだけ置くと、
-- 画面に出している小問の数との突き合わせ（src/content/problems.test.ts）が
-- できなくなる。テストはこのファイルを直接読んで本文と照合する。
--
-- PDF の「練習問題A・B」は登録しない。中1数学と同じ問題で、
-- 代数1 の練習問題10・11 と中身が一致するため。重複して登録すると
-- 同じ問題の記録が2か所に分かれ、正答率も反復の記録も分散する。
insert into public.exercise_sets (category_id, number, problem_count)
select c.id, v.number, v.cnt
from public.categories c,
  (values
    (1,4),(2,4),(3,1),(4,1),(5,1),(6,5),(7,2),(8,1),(9,2),(10,2),(11,2),
    (12,3),(13,3),(14,3),(15,3),(16,1),(17,1),(18,2),(19,1),(20,1),(21,1),
    (22,2),(23,2)
  ) as v(number, cnt)
where c.name = '代数2'
on conflict (category_id, number) do update set problem_count = excluded.problem_count;

-- 検証: 48 が返ること
-- select sum(problem_count) from public.exercise_sets es
--   join public.categories c on c.id = es.category_id where c.name = '代数2';
