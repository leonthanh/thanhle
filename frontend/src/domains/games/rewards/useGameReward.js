import { useCallback, useRef, useState } from "react";
import { canEarnXp, submitGameResult } from "./progressApi";

// Dùng chung cho mọi game: gọi report() một lần khi kết thúc ván, reset() khi chơi lại.
export const useGameReward = (gameId) => {
  const [reward, setReward] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | saving | done | skipped | error
  const sentRef = useRef(false);

  const report = useCallback(
    async ({ correct, total }) => {
      if (sentRef.current) return;
      sentRef.current = true;
      try {
        if (!canEarnXp()) {
          setStatus("skipped");
          return;
        }
        setStatus("saving");
        const result = await submitGameResult({
          gameId,
          correct: Math.max(0, Math.round(correct)),
          total: Math.max(1, Math.round(total)),
        });
        setReward(result);
        setStatus("done");
      } catch {
        setStatus("error"); // lỗi mạng không được làm hỏng ván chơi
      }
    },
    [gameId]
  );

  const reset = useCallback(() => {
    sentRef.current = false;
    setReward(null);
    setStatus("idle");
  }, []);

  return { reward, status, report, reset };
};
