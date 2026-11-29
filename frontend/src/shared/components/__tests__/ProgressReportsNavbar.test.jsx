import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AdminNavbar from "../AdminNavbar";

jest.mock("../../utils/api", () => ({
  apiPath: jest.fn((path) => path),
  authFetch: jest.fn(() => new Promise(() => {})),
  hostPath: jest.fn((path) => path),
  logoutAuthSession: jest.fn(),
  getStoredUser: jest.fn(),
}));

jest.mock("../../utils/adminSubmissionRequests", () => ({
  fetchAdminSubmissionJson: jest.fn(() => new Promise(() => {})),
}));

jest.mock("../../utils/cambridgeFeedback", () => ({
  hasResolvedSubmissionFeedback: jest.fn(() => false),
}));

jest.mock("../../utils/permissions", () => ({
  canManageCategory: jest.fn(() => true),
}));

const { getStoredUser } = require("../../utils/api");

describe("AdminNavbar progress report access", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test.each([
    ["teacher", true],
    ["admin", true],
    ["student", false],
  ])("exposes Reports for %s users only", (role, isVisible) => {
    getStoredUser.mockReturnValue({
      id: 12,
      name: "Test User",
      role,
      canManageTests: true,
    });

    render(
      <MemoryRouter initialEntries={["/admin/progress-reports"]}>
        <AdminNavbar />
      </MemoryRouter>
    );

    const reportsButton = screen.queryByRole("button", { name: "Reports" });
    expect(Boolean(reportsButton)).toBe(isVisible);

    if (reportsButton) {
      fireEvent.click(reportsButton);
      expect(screen.getByRole("link", { name: "Star Edu" })).toHaveAttribute(
        "href",
        "/admin/progress-reports?report=general"
      );
    }
  });
});
