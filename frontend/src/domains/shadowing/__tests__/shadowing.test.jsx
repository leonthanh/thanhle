import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Routes } from "react-router-dom";
import { buildAdminRoutes } from "../../../app/routes/adminRoutes";
import { loadTracks, replaceTracks } from "../audioStore";
import { segmentBySilence } from "../segmentAudio";
import ShadowingPage from "../ShadowingPage";
import { loadTranscripts, toTracks, transcriptNumber } from "../shadowingUtils";

jest.mock("../../../shared/components/AdminNavbar", () => () => null);
jest.mock("../audioStore", () => ({
  loadTracks: jest.fn(),
  replaceTracks: jest.fn(),
  clearTracks: jest.fn(),
}));

const signIn = (role) => {
  localStorage.setItem("user", JSON.stringify({ id: 1, name: "Tester", role }));
  localStorage.setItem("accessToken", "test-token");
};

const audioFile = (name) => new File(["x"], name, { type: "audio/mpeg" });

beforeEach(() => {
  localStorage.clear();
  loadTracks.mockResolvedValue([]);
  replaceTracks.mockResolvedValue();
  URL.createObjectURL = jest.fn(() => "blob:test");
  URL.revokeObjectURL = jest.fn();
});

describe("segmentBySilence", () => {
  const rate = 1000;
  // Ghép các khoảng [giây, độ to] thành tín hiệu giả
  const signal = (parts) => Float32Array.from(
    parts.flatMap(([seconds, level]) =>
      Array.from({ length: Math.round(seconds * rate) }, (_, i) => (i % 2 ? level : -level)))
  );

  test("cắt ở chỗ ngừng dài, bỏ qua chỗ ngừng ngắn", () => {
    const samples = signal([[1, 0.5], [0.2, 0], [1, 0.5], [1, 0], [1, 0.5]]);
    const segments = segmentBySilence(samples, rate, 0.45);

    expect(segments).toHaveLength(2);
    expect(segments[0].end).toBeCloseTo(2.32, 1);
    expect(segments[1].start).toBeCloseTo(3.08, 1);
    expect(segmentBySilence(samples, rate, 0.1)).toHaveLength(3);
  });

  test("bản thu im lặng không có đoạn nào", () => {
    expect(segmentBySilence(signal([[2, 0]]), rate)).toEqual([]);
  });
});

describe("file nghe", () => {
  test("chỉ lấy file âm thanh và xếp theo số", () => {
    const tracks = toTracks([audioFile("L1_10.mp3"), new File(["x"], "a.pdf"), audioFile("L1_2.mp3")]);
    expect(tracks.map((track) => track.name)).toEqual(["L1_2", "L1_10"]);
    expect(transcriptNumber("Mindset_L1_02")).toBe("02");
  });
});

describe("ShadowingPage", () => {
  test("chọn file, chuyển track và lưu transcript theo từng track", async () => {
    render(<ShadowingPage />);
    fireEvent.change(await screen.findByLabelText("Hoặc chọn từng file (điện thoại)"), {
      target: { files: [audioFile("Mindset_L1_02.mp3"), audioFile("Mindset_L1_01.mp3")] },
    });

    expect(screen.getByLabelText("File nghe Mindset_L1_01")).toBeInTheDocument();
    expect(replaceTracks).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Track sau" }));
    fireEvent.click(screen.getByRole("button", { name: "Mở transcript" }));
    fireEvent.change(screen.getByLabelText(/Transcript 02/), { target: { value: "Hello there." } });

    expect(loadTranscripts()).toEqual({ Mindset_L1_02: "Hello there." });
  });
});

describe("quyền vào /admin/shadowing", () => {
  const openRoute = () => render(
    <MemoryRouter initialEntries={["/admin/shadowing"]}>
      <React.Suspense fallback={null}>
        <Routes>{buildAdminRoutes()}</Routes>
      </React.Suspense>
    </MemoryRouter>
  );

  test("admin vào được", async () => {
    signIn("admin");
    openRoute();
    expect(await screen.findByRole("heading", { name: "Shadowing" })).toBeInTheDocument();
  });

  test.each(["teacher", "student"])("%s bị chuyển đi", (role) => {
    signIn(role);
    openRoute();
    expect(screen.queryByRole("heading", { name: "Shadowing" })).not.toBeInTheDocument();
  });
});
