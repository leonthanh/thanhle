// Mọi dữ liệu shadowing lấy từ máy chủ qua API chỉ dành cho admin, không nằm trong mã nguồn.
import { apiPath, authFetch, hostPath } from "../../shared/utils/api";

const request = async (path, options) => {
  const response = await authFetch(apiPath(`shadowing/${path}`), options);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};

export const fetchUnits = async () => (await request("units")).units;

export const fetchTrack = (id) => request(`tracks/${encodeURIComponent(id)}`);

/** URL nghe có hạn, gắn thẳng vào thẻ <audio> để trình duyệt tua bằng Range. */
export const fetchAudioUrl = async (id) => {
  const { url } = await request(`tracks/${encodeURIComponent(id)}/ticket`, { method: "POST" });
  return hostPath(url);
};
