import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ExamCoreTestBuilder from "../ExamCoreTestBuilder";

jest.mock("uuid", () => ({ v4: () => "test-id" }));
jest.mock("../../../../../shared/components/AdminNavbar", () => () => null);

describe("Prepare Listening: listen and tick the box", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem("user", JSON.stringify({ id: 1, name: "Admin", role: "admin" }));
    window.alert = jest.fn();
    window.confirm = jest.fn(() => true);
    global.fetch = jest.fn(() => Promise.resolve({ ok: true, json: async () => ({ id: 4 }) }));
  });

  test("offers the type and builds 5 picture questions that are saved", async () => {
    render(
      <MemoryRouter>
        <ExamCoreTestBuilder
          testType="exam-listening-v1"
          prepareListening
          editId={4}
          apiBasePath="exam-levels/prepare/listening/tests"
          successPathResolver={() => "/done"}
          initialData={{
            title: "Prepare Listening",
            classCode: "PP-4A",
            parts: [{
              partNumber: 1,
              title: "Part 2",
              sections: [{ sectionTitle: "", questionType: "fill", questions: [{ questionText: "", correctAnswer: "" }] }],
            }],
          }}
        />
      </MemoryRouter>
    );

    const select = (await screen.findAllByRole("combobox")).find((element) =>
      element.querySelector('option[value="image-tick"]')
    );
    expect(select).toBeTruthy();
    fireEvent.change(select, { target: { value: "image-tick" } });

    const questions = screen.getAllByPlaceholderText(/How did Lucy/);
    expect(questions).toHaveLength(5);
    fireEvent.change(questions[0], { target: { value: "What's the time?" } });
    // Radios 0-2 belong to the example, 3-5 to question 1.
    fireEvent.click(screen.getAllByRole("radio", { name: "Đúng" })[4]);

    fireEvent.click(screen.getAllByRole("button", { name: "Xóa câu" })[4]);
    expect(screen.getAllByPlaceholderText(/How did Lucy/)).toHaveLength(4);

    fireEvent.click(screen.getAllByRole("button", { name: /Lưu|Cập nhật/ })[0]);
    const confirm = screen.queryAllByRole("button", { name: /Xác nhận/ })[0];
    if (confirm) fireEvent.click(confirm);

    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    const [, options] = global.fetch.mock.calls[global.fetch.mock.calls.length - 1];
    const payload = JSON.parse(options.body);
    const section = payload.parts[0].sections[0];
    expect(section.questionType).toBe("image-tick");
    expect(section.questions).toHaveLength(4);
    expect(section.questions[0]).toMatchObject({ questionText: "What's the time?", correctAnswer: "B" });
    expect(section.exampleItem).toBeDefined();
    expect(payload.totalQuestions).toBe(4);
  });
});
