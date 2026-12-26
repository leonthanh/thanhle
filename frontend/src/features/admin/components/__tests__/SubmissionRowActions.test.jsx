import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import SubmissionRowActions from "../SubmissionRowActions";
import SubmissionFeedbackModal from "../SubmissionFeedbackModal";

describe("shared submission buttons", () => {
  test("shows Details, Feedback, Review Essay and Delete in that order", () => {
    render(
      <SubmissionRowActions
        onDetails={() => {}}
        onFeedback={() => {}}
        onReviewEssay={() => {}}
        pendingEssayCount={2}
        onDelete={() => {}}
      />
    );

    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual([
      "Details",
      "Feedback",
      "Review Essay2",
      "Delete",
    ]);
  });

  test("hides Delete for teachers who are not admin", () => {
    render(<SubmissionRowActions onDetails={() => {}} onFeedback={() => {}} />);

    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  });
});

describe("shared feedback window", () => {
  test("warns about unmarked essays and saves the text", async () => {
    const onSave = jest.fn().mockResolvedValue();
    const onClose = jest.fn();
    render(
      <SubmissionFeedbackModal
        studentName="An"
        initialReviewer="Thanh"
        pendingEssayCount={2}
        onSave={onSave}
        onClose={onClose}
      />
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Còn 2 bài viết chưa chấm");
    expect(screen.getByRole("button", { name: "Save Feedback" })).toBeDisabled();

    fireEvent.change(screen.getByLabelText("Feedback"), { target: { value: "  Good work  " } });
    fireEvent.click(screen.getByRole("button", { name: "Save Feedback" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(onSave).toHaveBeenCalledWith("Good work", "Thanh");
  });

  test("keeps the window open and shows the error when saving fails", async () => {
    const onClose = jest.fn();
    render(
      <SubmissionFeedbackModal
        initialFeedback="Old"
        onSave={jest.fn().mockRejectedValue(new Error("Server busy"))}
        onClose={onClose}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Save Feedback" }));

    expect(await screen.findByText("Server busy")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
