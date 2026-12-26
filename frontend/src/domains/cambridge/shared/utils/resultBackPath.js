// Nút Back ở trang kết quả: giáo viên/admin về danh sách bài nộp đúng level và kỹ năng.
// Trả về null nếu dùng đường dẫn mặc định (học sinh).
export default function getTeacherResultBackPath({ isTeacherView, isPrepare, isGateway, submission }) {
  if (!isTeacherView) return null;

  // Xét Prepare trước: bài Prepare cũng có testType "gateway-...".
  if (isPrepare) {
    if (!submission?.skill) return "/prepare/submissions";
    const skill = submission.skill === "listening" ? "listening" : "reading-writing";
    return `/prepare/submissions?skill=${skill}`;
  }

  const list = isGateway ? "/admin/gateway-submissions" : "/admin/cambridge-submissions";
  if (!submission) return list;
  const isListening = String(submission.testType || "").toLowerCase().includes("listening");
  const path = `${list}?view=${isListening ? "listening" : "reading"}`;
  if (isGateway) return path;

  const level = String(submission.testType || "").toLowerCase().split("-")[0];
  return level ? `${path}&level=${level}` : path;
}
