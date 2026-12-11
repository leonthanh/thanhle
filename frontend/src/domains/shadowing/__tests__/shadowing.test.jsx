import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Routes } from "react-router-dom";
import { buildAdminRoutes } from "../../../app/routes/adminRoutes";
import { fetchAudioUrl, fetchTrack, fetchUnits } from "../shadowingApi";
import { findActive, sentenceRange, trackLabel } from "../shadowingUtils";

jest.mock("../../../shared/components/AdminNavbar", () => () => null);
jest.mock("../shadowingApi", () => ({
  fetchUnits: jest.fn(),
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
  fetchUnits.mockResolvedValue([{ number: 1, title: "Unit thử", tracks: [{ id: "T_02", duration: 3, preview: "Hello there." }] }]);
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
  test("unit → track → trang nghe", async () => {
    signIn("admin");
    open("/admin/shadowing");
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
