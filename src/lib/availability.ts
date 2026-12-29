export type AvailabilityMode = "open_fulltime" | "open_project" | "unavailable";

export type AvailabilityStatus = {
  mode: AvailabilityMode;
  noteId?: string;
  noteEn?: string;
  showCvDownload?: boolean;
  showProfilePhoto?: boolean;
  updatedAt?: string;
};

export type AvailabilityHistoryEntry = {
  mode: AvailabilityMode;
  noteId?: string;
  noteEn?: string;
  showCvDownload: boolean;
  showProfilePhoto?: boolean;
  updatedAt: string;
};

export const DEFAULT_AVAILABILITY: AvailabilityStatus = {
  mode: "open_fulltime",
  showCvDownload: true,
  showProfilePhoto: true,
};

export const AVAILABILITY_STORAGE_KEY = "portfolio:availability";

export const isValidAvailabilityMode = (value: unknown): value is AvailabilityMode =>
  value === "open_fulltime" || value === "open_project" || value === "unavailable";

type Translate = (id: string, en: string) => string;

export const getAvailabilityPresentation = (
  status: AvailabilityStatus,
  t: Translate
) => {
  const custom = t(status.noteId?.trim() ?? "", status.noteEn?.trim() ?? "");

  if (status.mode === "open_project") {
    return {
      badgeClass:
        "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300",
      dotClass: "bg-sky-500 status-dot",
      label:
        custom ||
        t(
          "Saat ini bekerja · Terbuka untuk proyek QA sampingan / freelance",
          "Currently employed · Open for side / freelance QA projects"
        ),
      heroLabel:
        custom ||
        t(
          "Bandung · Terbuka untuk proyek QA sampingan",
          "Bandung · Open for side QA projects"
        ),
    };
  }

  if (status.mode === "unavailable") {
    return {
      badgeClass: "border-border bg-muted/60 text-muted-foreground",
      dotClass: "bg-muted-foreground/60",
      label:
        custom ||
        t(
          "Saat ini belum terbuka untuk peluang baru",
          "Currently not open to new opportunities"
        ),
      heroLabel:
        custom ||
        t(
          "Bandung · Belum tersedia untuk peluang baru",
          "Bandung · Currently unavailable"
        ),
    };
  }

  return {
    badgeClass:
      "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    dotClass: "bg-emerald-500 status-dot",
    label:
      custom ||
      t(
        "Terbuka untuk peluang QA — remote / on-site",
        "Open to QA opportunities — remote / on-site"
      ),
    heroLabel:
      custom || t("Bandung — Remote atau On-site", "Bandung — Remote or On-site"),
  };
};
