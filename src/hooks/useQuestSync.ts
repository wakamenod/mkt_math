import { useEffect, useRef } from "react";
import { useAuth } from "../auth/useAuth";
import { missingQuestClears } from "../stats/quest";
import { missingBadges } from "../stats/badges";
import {
  useBadges,
  useExerciseSets,
  useQuestClears,
  useSessions,
  useVideoSessions,
} from "./queries";
import { useRecordBadges, useRecordQuestClears } from "./mutations";

/**
 * しれんの達成とバッジを記録に追いつかせる。
 *
 * 記録の本体はあくまで sessions と video_sessions で、達成はそこから毎回導ける。
 * だからここでやるのは「導けるのに書かれていないぶんを足す」だけで、
 * 書き込みに失敗しても次に開いたときに埋まる。オフラインで保存できずに
 * 退避した回も、再送されればそのときの計算で拾われる。
 *
 * 逆に、すでに書かれたものには触らない。焼き付けた経験値と、取った日付を
 * 守るのがこれらのテーブルの存在理由なので、上書きも削除もしない。
 */
export function useQuestSync() {
  const { canEdit } = useAuth();
  const sessions = useSessions();
  const videos = useVideoSessions();
  const sets = useExerciseSets();
  const clears = useQuestClears();
  const badges = useBadges();
  const { mutate: recordClears } = useRecordQuestClears();
  const { mutate: recordBadges } = useRecordBadges();
  const runningClears = useRef(false);
  const runningBadges = useRef(false);

  useEffect(() => {
    if (!canEdit || runningClears.current) return;
    if (!sessions.data || !videos.data || !sets.data || !clears.data) return;

    const rows = missingQuestClears(
      sessions.data,
      videos.data,
      sets.data,
      clears.data,
    );
    if (rows.length === 0) return;

    runningClears.current = true;
    // 失敗しても画面には出さない。次の計算で同じものがまた出てくる。
    recordClears(rows, {
      onSettled: () => {
        runningClears.current = false;
      },
    });
  }, [canEdit, sessions.data, videos.data, sets.data, clears.data, recordClears]);

  useEffect(() => {
    if (!canEdit || runningBadges.current) return;
    if (!sessions.data || !videos.data || !badges.data) return;

    const rows = missingBadges(sessions.data, videos.data, badges.data);
    if (rows.length === 0) return;

    runningBadges.current = true;
    recordBadges(rows, {
      onSettled: () => {
        runningBadges.current = false;
      },
    });
  }, [canEdit, sessions.data, videos.data, badges.data, recordBadges]);
}
