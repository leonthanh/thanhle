// Nút Back ở trang kết quả: giáo viên/admin về danh sách bài nộp đúng level và kỹ năng.
// Trả về null nếu dùng đường dẫn mặc định (học sinh, Orange).
export default function getTeacherResultBackPath({ isTeacherView, isPrepare, isGateway, submission }) {
  if (!isTeacherView) return null;

  // Xét Prepare trước: bài Prepare cũng có testType "gateway-...".
  if (isPrepare) {
    if (!submission?.skill) return "/prepare/submissions";
    const skill = submission.skill === "listening" ? "listening" : "reading-writing";
    return `/prepare/submissions?skill=${skill}`;
  }

  if (!isGateway) return null;
  if (!submission) return "/admin/gateway-submissions";
  const isListening = String(submission.testType || "").toLowerCase().includes("listening");
  return `/admin/gateway-submissions?view=${isListening ? "listening" : "reading"}`;
}
