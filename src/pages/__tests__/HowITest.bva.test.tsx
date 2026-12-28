import { describe, expect, it, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AllProviders } from "@/test/utils";
import HowITest from "@/pages/HowITest";

describe("HowITest BVA & EP Calculator", () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem("language", "en");
  });

  it("updates boundary test rows when min and max bounds change", async () => {
    const user = userEvent.setup();
    render(
      <AllProviders route="/how-i-test">
        <HowITest />
      </AllProviders>
    );

    const minInput = screen.getByLabelText(/Minimum/i);
    const maxInput = screen.getByLabelText(/Maximum/i);

    await user.clear(minInput);
    await user.type(minInput, "10");
    await user.clear(maxInput);
    await user.type(maxInput, "20");

    expect(screen.getByText("9")).toBeInTheDocument();
    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.getByText("15")).toBeInTheDocument();
    expect(screen.getByText("20")).toBeInTheDocument();
    expect(screen.getByText("21")).toBeInTheDocument();
  });
});
