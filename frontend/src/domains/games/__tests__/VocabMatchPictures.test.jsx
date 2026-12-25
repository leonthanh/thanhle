import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import VocabMatch from "../components/VocabMatch";

jest.mock("../rewards/progressApi", () => ({ canEarnXp: () => false, logMistakes: jest.fn() }));

test("Starters Word Match shows a picture to tap for each word", () => {
  render(<MemoryRouter><VocabMatch band="ost" /></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: /Unit 2/ }));
  const words = within(screen.getByRole("list", { name: "English words" })).getAllByRole("button");
  const pictures = within(screen.getByRole("list", { name: "Vietnamese meanings" }));

  expect(screen.getByText(/tap its picture/)).toBeInTheDocument();
  expect(screen.getAllByTestId(/^art-/)).toHaveLength(words.length);
  const word = words[0].textContent;
  fireEvent.click(words[0]);
  fireEvent.click(pictures.getByTestId(`art-${word}`));
  expect(screen.getByText(`1/${words.length} matched · 0 mistakes`)).toBeInTheDocument();
});

test("a band without pictures keeps the two columns", () => {
  render(<MemoryRouter><VocabMatch band="gwb1" /></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: /Unit 1\b/ }));
  expect(screen.getByText(/Vietnamese meaning/)).toBeInTheDocument();
  expect(screen.queryByTestId(/^art-/)).not.toBeInTheDocument();
});
