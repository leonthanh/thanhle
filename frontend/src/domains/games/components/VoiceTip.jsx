import React from "react";
import GameIcon from "../ui/GameIcon";

// Giọng đọc lấy từ trình duyệt; Edge trên máy tính có giọng Sonia tự nhiên hơn (speakWord tự chọn).
const VoiceTip = () => (
  <p className="voice-tip" lang="vi">
    <GameIcon name="sound" size={16} />
    <span>Nghe tự nhiên hơn: mở bằng <b>Microsoft Edge</b> trên máy tính, game sẽ đọc bằng giọng <b>Sonia</b>.</span>
  </p>
);

export default VoiceTip;
