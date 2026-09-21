import { useEffect, useRef } from "react";
import { useAuth } from "../auth/useAuth";
import { missingQuestClears } from "../stats/quest";
import {
  useExerciseSets,
  useQuestClears,
  useSessions,
  useVideoSessions,
} from "./queries";
import { useRecordQuestClears } from "./mutations";

/**
 * しれんの達成を記録に追いつかせる。
 *
 * 記録の本体はあくまで sessions で、達成はそこから毎回導ける。
 * だからここでやるのは「導けるのに書かれていないぶんを足す」だけで、
 * 書き込みに失敗しても次に開いたときに埋まる。オフラインで保存できずに
 * 退避した回も、再送されればそのときの計算で拾われる。
 *
 * 逆に、すでに書かれた達成には触らない。焼き付けた経験値を守るのが
 * このテーブルの存在理由なので、上書きも削除もしない。
 */
export function useQuestSync() {
  const { canEdit } = useAuth();
  const sessions = useSessions();
  const videos = useVideoSessions();
  const sets = useExerciseSets();
  const clears = useQuestClears();
  const { mutate } = useRecordQuestClears();
  const running = useRef(false);

  useEffect(() => {
    if (!canEdit || running.current) return;
    if (!sessions.data || !videos.data || !sets.data || !clears.data) return;

    const rows = missingQuestClears(
      sessions.data,
      videos.data,
      sets.data,
      clears.data,
    );
    if (rows.length === 0) return;

    running.current = true;
    mutate(rows, {
      // 失敗しても画面には出さない。次の計算で同じものがまた出てくる。
      onSettled: () => {
        running.current = false;
      },
    });
  }, [canEdit, sessions.data, videos.data, sets.data, clears.data, mutate]);
}
