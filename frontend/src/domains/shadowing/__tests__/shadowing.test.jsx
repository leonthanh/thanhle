import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Routes } from "react-router-dom";
import { buildAdminRoutes } from "../../../app/routes/adminRoutes";
import { fetchAudioUrl, fetchBooks, fetchLesson, fetchPageBlob, fetchTrack } from "../shadowingApi";
import { findActive, sentenceRange, trackLabel } from "../shadowingUtils";

jest.mock("../../../shared/components/AdminNavbar", () => () => null);
jest.mock("../shadowingApi", () => ({
  fetchBooks: jest.fn(),
  fetchLesson: jest.fn(),
  fetchPageBlob: jest.fn(),
  fetchTrack: jest.fn(),
  fetchAudioUrl: jest.fn(),
}));

// Dữ liệu giả, không dùng lời trong sách
const word = (w, start, vi) => ({ w, start, end: start + 0.4, vi });
const sentences = [
  { start: 0, end: 0.9, text: "Hello there.", vi: "Xin chào.", words: [word("Hello", 0, "xin chào"), word("there.", 0.5)] },
  { start: 2, end: 2.9, text: "Good bye.", vi: "", words: [word("Good", 2), word("bye.", 2.5)] },
];

const signIn = (role) => {
  localStorage.setItem("user", JSON.stringify({ id: 1, name: "Tester", role }));
  localStorage.setItem("accessToken", "test-token");
};

const open = (path) => render(
  <MemoryRouter initialEntries={[path]}>
    <React.Suspense fallback={null}>
      <Routes>{buildAdminRoutes()}</Routes>
    </React.Suspense>
  </MemoryRouter>
);

beforeEach(() => {
  localStorage.clear();
  const unit = { number: 1, title: "Unit thử", tracks: [{ id: "T_02", duration: 3, preview: "Hello there." }] };
  fetchBooks.mockResolvedValue([{ id: "mindset1", units: [unit] }, { id: "mindset2", units: [] }]);
  fetchTrack.mockResolvedValue({ id: "T_02", duration: 3, sentences });
  fetchAudioUrl.mockResolvedValue("/audio-test");
  jest.spyOn(window.HTMLMediaElement.prototype, "play").mockResolvedValue();
  jest.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
});

afterEach(() => jest.restoreAllMocks());

describe("hàm thuần", () => {
  test("tìm câu và từ đang đọc, giữ nguyên trong lúc ngừng", () => {
    expect(findActive(sentences, 0.6)).toEqual({ sentence: 0, word: 1 });
    expect(findActive(sentences, 1.5)).toEqual({ sentence: 0, word: 1 });
    expect(findActive(sentences, 2.1)).toEqual({ sentence: 1, word: 0 });
  });

  test("khoảng A-B nhận hai câu theo thứ tự bất kỳ", () => {
    expect(sentenceRange(sentences, 1, 0)).toMatchObject({ first: 0, last: 1, start: 0 });
    expect(sentenceRange(sentences, 0).end).toBeCloseTo(1.1);
    expect(trackLabel("Mindset_L1_02")).toBe("Track 2");
  });
});

describe("điều hướng", () => {
  test("sách → unit → track → trang nghe", async () => {
    signIn("admin");
    open("/admin/shadowing");
    expect(await screen.findByRole("link", { name: /Mindset for IELTS 1/ })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Mindset for IELTS 2/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: /Mindset for IELTS 1/ }));
    fireEvent.click(await screen.findByRole("link", { name: /Unit thử/ }));
    fireEvent.click(await screen.findByRole("link", { name: /Track 2/ }));
    expect(await screen.findByRole("button", { name: "Nghe câu 2" })).toBeInTheDocument();
  });

  test.each(["teacher", "student"])("%s bị chuyển đi", (role) => {
    signIn(role);
    open("/admin/shadowing/track/T_02");
    expect(fetchTrack).not.toHaveBeenCalled();
  });
});

describe("trang nghe", () => {
  const openTrack = async () => {
    signIn("admin");
    open("/admin/shadowing/track/T_02");
    await screen.findByRole("button", { name: "Nghe câu 1" });
  };

  test("chạm từ hiện nghĩa, giữ câu hiện bản dịch", async () => {
    await openTrack();
    fireEvent.click(screen.getByRole("button", { name: "Hello" }));
    expect(screen.getByText(/: xin chào/)).toBeInTheDocument();

    jest.useFakeTimers();
    fireEvent.pointerDown(screen.getByRole("button", { name: "Good" }));
    act(() => { jest.advanceTimersByTime(600); });
    expect(screen.getByText("Chưa có bản dịch.")).toBeInTheDocument();
    jest.useRealTimers();
  });

  test("phát đúng câu, chọn A-B và ẩn transcript", async () => {
    await openTrack();
    const audio = screen.getByLabelText("File nghe");
    fireEvent.click(screen.getByRole("button", { name: "Nghe câu 2" }));
    expect(audio.currentTime).toBe(2);

    fireEvent.click(screen.getByRole("button", { name: "A-B" }));
    fireEvent.click(screen.getByRole("button", { name: "Nghe câu 2" }));
    fireEvent.click(screen.getByRole("button", { name: "Nghe câu 1" }));
    expect(screen.getByText("Đang lặp câu 1–2.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Ẩn transcript" }));
    expect(screen.queryByRole("button", { name: "Hello" })).not.toBeInTheDocument();
  });
});

describe("thu âm", () => {
  test("bản thu rỗng thì báo lỗi, không hiện trình phát", async () => {
    navigator.mediaDevices = { getUserMedia: jest.fn().mockResolvedValue({ getTracks: () => [] }) };
    window.MediaRecorder = class {
      start() { this.state = "recording"; }
      stop() { this.state = "inactive"; this.onstop(); }
    };
    signIn("admin");
    open("/admin/shadowing/track/T_02");
    fireEvent.click(await screen.findByRole("button", { name: /Thu câu/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Dừng thu" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Không thu được tiếng");
    expect(screen.queryByLabelText("Bản thu của mình")).not.toBeInTheDocument();
    delete window.MediaRecorder;
    delete navigator.mediaDevices;
  });
});

describe("bài luyện", () => {
  const lesson = {
    id: "L_1",
    book: "mindset1",
    unit: 1,
    title: "Bài thử",
    exercises: [{
      title: "Thử",
      instruction: "Chọn",
      tip: "Mẹo",
      items: [
        { type: "choice", prompt: "A ___ B", image: "data:image/png;base64,AA==", options: ["đúng", "sai"], answer: "đúng", vi: "nghĩa" },
        { type: "order", prompt: "Xếp", tiles: ["b", "a"], answers: ["a b"], join: " ", vi: "" },
      ],
    }],
  };

  test("trả lời sai thì cho làm lại đúng câu đó và lưu điểm", async () => {
    fetchLesson.mockResolvedValue(lesson);
    signIn("admin");
    open("/admin/shadowing/lesson/L_1");

    fireEvent.click(await screen.findByRole("button", { name: /Thử/ }));
    expect(screen.getByRole("img", { name: "Hình của câu hỏi" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "sai" }));
    expect(screen.getByRole("status")).toHaveTextContent("Đáp án: đúng");
    fireEvent.click(screen.getByRole("button", { name: "Nghi đáp án sai" }));
    fireEvent.click(screen.getByRole("button", { name: "Tiếp" }));

    fireEvent.click(screen.getByRole("button", { name: "a" }));
    fireEvent.click(screen.getByRole("button", { name: "b" }));
    fireEvent.click(screen.getByRole("button", { name: "Tiếp" }));
    expect(screen.getByText("1/2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Làm lại câu sai" }));
    fireEvent.click(screen.getByRole("button", { name: "đúng" }));
    fireEvent.click(screen.getByRole("button", { name: "Tiếp" }));
    fireEvent.click(screen.getByRole("button", { name: "Chọn bài khác" }));

    expect(screen.getByText("Cao nhất 1/2")).toBeInTheDocument();
    expect(screen.getByText(/Câu nghi sai/)).toHaveTextContent("1.1");
  });

  test("bài đọc giữ thứ tự lựa chọn; bài viết lưu nháp và mở bài mẫu", async () => {
    fetchLesson.mockResolvedValue({
      ...lesson,
      exercises: [
        {
          title: "Đọc",
          instruction: "Chọn đoạn",
          passage: "A Head\nSome made-up text.",
          items: [{ type: "choice", prompt: "Which?", options: ["A", "B", "C"], answer: "B", keepOrder: true }],
        },
        { title: "Viết", type: "write", instruction: "Write", notes: ["Say hello"], model: "Hello there.", items: [] },
      ],
    });
    signIn("admin");
    open("/admin/shadowing/lesson/L_1");

    fireEvent.click(await screen.findByRole("button", { name: /Đọc/ }));
    expect(screen.getByText("Some made-up text.")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /^[ABC]$/ }).map((button) => button.textContent)).toEqual(["A", "B", "C"]);
    fireEvent.click(screen.getByRole("button", { name: "Thoát" }));

    fireEvent.click(screen.getByRole("button", { name: /Viết/ }));
    expect(screen.queryByText("Hello there.")).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Bài viết của bạn" }), { target: { value: "Hi my friend" } });
    fireEvent.click(screen.getByRole("button", { name: "Xem bài mẫu" }));
    expect(screen.getByText("Hello there.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Thoát" }));

    expect(screen.getByText("Đã viết 3 từ")).toBeInTheDocument();
  });

  test("bài nghe: mở audio, chọn đủ hai đáp án; bài nói có nút thu", async () => {
    fetchAudioUrl.mockResolvedValue("/fake.mp3");
    fetchLesson.mockResolvedValue({
      ...lesson,
      exercises: [
        {
          title: "Nghe",
          instruction: "Chọn hai",
          audio: [{ id: "x_1", label: "Nghe đoạn 1" }],
          script: "Made-up script.",
          items: [{ type: "multi", prompt: "Two?", options: ["một", "hai", "ba"], answer: ["một", "ba"] }],
        },
        { title: "Nói", type: "speak", instruction: "Speak", notes: ["Who"], items: [] },
      ],
    });
    signIn("admin");
    open("/admin/shadowing/lesson/L_1");

    expect(await screen.findByText("Có audio · 1 câu")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^1 Nghe/ }));
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Nghe đoạn 1" })); });
    expect(fetchAudioUrl).toHaveBeenCalledWith("x_1");
    expect(screen.getByLabelText("Nghe đoạn 1")).toHaveAttribute("src", "/fake.mp3");
    fireEvent.click(screen.getByRole("button", { name: "ba" }));
    fireEvent.click(screen.getByRole("button", { name: "một" }));
    fireEvent.click(screen.getByRole("button", { name: "Kiểm tra" }));
    expect(screen.getByRole("status")).toHaveTextContent("Đúng");
    fireEvent.click(screen.getByRole("button", { name: "Thoát" }));

    fireEvent.click(screen.getByRole("button", { name: /Bài nói/ }));
    expect(screen.getByRole("button", { name: "Thu bài nói" })).toBeInTheDocument();
  });
});

describe("đọc sách", () => {
  const reader = {
    id: "R_1",
    kind: "reader",
    book: "mindset1",
    unit: 1,
    unitTitle: "Unit thử",
    title: "Đọc sách",
    pages: [
      { page: 11, title: "Mở đầu", notes: ["Ghi chú thử"] },
      { page: 12, title: "Nghe", tracks: ["T_02"] },
    ],
    answers: [20],
  };

  beforeEach(() => {
    const unit = { number: 1, title: "Unit thử", tracks: [], lessons: [{ id: "R_1", title: "Đọc sách", kind: "reader", pages: 2 }] };
    fetchBooks.mockResolvedValue([{ id: "mindset1", units: [unit] }]);
    fetchLesson.mockResolvedValue(reader);
    fetchPageBlob.mockResolvedValue(new Blob());
    URL.createObjectURL = jest.fn(() => "blob:page");
    URL.revokeObjectURL = jest.fn();
  });

  test("bấm unit là mở sách, lần sau mở đúng trang đang đọc", async () => {
    signIn("admin");
    const first = open("/admin/shadowing/book/mindset1");
    fireEvent.click(await screen.findByRole("link", { name: /Trang 1\/2/ }));
    expect(await screen.findByRole("img", { name: "Trang 1: Mở đầu" })).toBeInTheDocument();
    expect(screen.getByText("Ghi chú thử")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Sau ›" }));
    expect(await screen.findByRole("img", { name: "Trang 2: Nghe" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Nghe Track 2/ }));
    expect(await screen.findByLabelText("Track 2")).toHaveAttribute("src", "/audio-test");
    first.unmount();

    open("/admin/shadowing");
    fireEvent.click(await screen.findByRole("link", { name: /Học tiếp.*trang 2/ }));
    expect(await screen.findByRole("img", { name: "Trang 2: Nghe" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Đáp án" }));
    expect(await screen.findByRole("img", { name: "Trang đáp án" })).toBeInTheDocument();
    expect(fetchPageBlob).toHaveBeenLastCalledWith("mindset1", 20);
  });
});
