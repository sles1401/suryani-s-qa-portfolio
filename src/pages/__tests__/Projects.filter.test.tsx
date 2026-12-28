import { describe, expect, it, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AllProviders } from "@/test/utils";
import Projects from "@/pages/Projects";

describe("Projects category filter", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("language", "en");
  });

  it("filters projects by Internal NDA, External NDA, Public, and All", async () => {
    const user = userEvent.setup();
    render(
      <AllProviders route="/projects">
        <Projects />
      </AllProviders>
    );

    expect(screen.getByText("E-Recruitment")).toBeInTheDocument();
    expect(screen.getByText("Stock Management System")).toBeInTheDocument();
    expect(screen.getByText("QA Tech Hub")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /External NDA/i }));
    expect(screen.getByText("Stock Management System")).toBeInTheDocument();
    expect(screen.queryByText("E-Recruitment")).toBeNull();
    expect(screen.queryByText("QA Tech Hub")).toBeNull();

    await user.click(screen.getByRole("button", { name: /Public/i }));
    expect(screen.getByText("QA Tech Hub")).toBeInTheDocument();
    expect(screen.queryByText("Stock Management System")).toBeNull();

    await user.click(screen.getByRole("button", { name: /All/i }));
    expect(screen.getByText("E-Recruitment")).toBeInTheDocument();
    expect(screen.getByText("Stock Management System")).toBeInTheDocument();
    expect(screen.getByText("QA Tech Hub")).toBeInTheDocument();
  });
});
