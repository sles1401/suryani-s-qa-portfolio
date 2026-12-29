import { describe, expect, it } from "vitest";
import { validateContact } from "./contact-validation";

const tId = (id: string, _en: string) => id;
const tEn = (_id: string, en: string) => en;

const base = {
  name: "Suryani QA",
  email: "visitor@example.com",
  subject: "Collaboration",
  message: "Hello, I would like to discuss a QA project.",
};

describe("validateContact", () => {
  it("accepts a valid visitor payload", () => {
    expect(validateContact(base, tEn)).toEqual({ ok: true });
  });

  it("rejects the site owner email address case-insensitively", () => {
    const resId = validateContact({ ...base, email: " suryanilestari123@gmail.com " }, tId);
    expect(resId.ok).toBe(false);
    if (!resId.ok) {
      expect(resId.fieldErrors.email).toContain("email pemilik situs");
    }

    const resEn = validateContact({ ...base, email: "SuryaniLestari123@GMAIL.COM" }, tEn);
    expect(resEn.ok).toBe(false);
    if (!resEn.ok) {
      expect(resEn.fieldErrors.email).toContain("site owner's email");
    }
  });
});
