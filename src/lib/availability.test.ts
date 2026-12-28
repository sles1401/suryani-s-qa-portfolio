import { describe, expect, it } from "vitest";
import { getAvailabilityPresentation } from "./availability";

const tId = (id: string, _en: string) => id;
const tEn = (_id: string, en: string) => en;

describe("getAvailabilityPresentation", () => {
  it("renders default open_fulltime labels in ID and EN", () => {
    const idRes = getAvailabilityPresentation({ mode: "open_fulltime" }, tId);
    const enRes = getAvailabilityPresentation({ mode: "open_fulltime" }, tEn);
    expect(idRes.label).toContain("Terbuka untuk peluang QA");
    expect(enRes.label).toContain("Open to QA opportunities");
    expect(enRes.badgeClass).toContain("emerald");
  });

  it("renders open_project labels for side/freelance QA work", () => {
    const idRes = getAvailabilityPresentation({ mode: "open_project" }, tId);
    const enRes = getAvailabilityPresentation({ mode: "open_project" }, tEn);
    expect(idRes.label).toContain("proyek QA sampingan");
    expect(enRes.label).toContain("side / freelance QA projects");
    expect(enRes.badgeClass).toContain("sky");
  });

  it("renders unavailable labels", () => {
    const idRes = getAvailabilityPresentation({ mode: "unavailable" }, tId);
    const enRes = getAvailabilityPresentation({ mode: "unavailable" }, tEn);
    expect(idRes.label).toContain("belum terbuka");
    expect(enRes.label).toContain("not open");
  });

  it("prefers custom noteId/noteEn when provided", () => {
    const status = {
      mode: "open_project" as const,
      noteId: "Hanya akhir pekan",
      noteEn: "Weekends only",
    };
    expect(getAvailabilityPresentation(status, tId).label).toBe("Hanya akhir pekan");
    expect(getAvailabilityPresentation(status, tEn).label).toBe("Weekends only");
  });
});
