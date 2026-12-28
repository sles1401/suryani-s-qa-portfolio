import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bug,
  Download,
  FileText,
  FolderGit2,
  Home,
  Languages,
  Lock,
  Mail,
  Moon,
  Search,
  Sun,
  Terminal,
  Wrench,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useAvailability } from "@/contexts/AvailabilityContext";
import { CV_URL } from "@/lib/links";

export const OPEN_COMMAND_PALETTE_EVENT = "open-command-palette";

type ActionItem = {
  id: string;
  label: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  run: () => void;
};

const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { status } = useAvailability();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    const onCustomOpen = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_COMMAND_PALETTE_EVENT, onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, onCustomOpen);
    };
  }, []);

  const items: ActionItem[] = useMemo(
    () => [
      { id: "home", label: t("Beranda", "Home"), hint: "/", icon: Home, run: () => navigate("/") },
      { id: "projects", label: t("Proyek & Bukti", "Projects & Evidence"), hint: "/projects", icon: FolderGit2, run: () => navigate("/projects") },
      { id: "process", label: t("Cara Saya Menguji", "How I Test"), hint: "/how-i-test", icon: Wrench, run: () => navigate("/how-i-test") },
      { id: "resume", label: t("Resume & CV", "Resume & CV"), hint: "/resume", icon: FileText, run: () => navigate("/resume") },
      { id: "contact", label: t("Kontak", "Contact"), hint: "/contact", icon: Mail, run: () => navigate("/contact") },
      { id: "bug-hunter", label: "Bug Hunter", hint: "/bug-hunter", icon: Bug, run: () => navigate("/bug-hunter") },
      { id: "api-console", label: "Mini API Console", hint: "/api-console", icon: Terminal, run: () => navigate("/api-console") },
      { id: "admin", label: t("Admin Status", "Admin Status"), hint: "/admin", icon: Lock, run: () => navigate("/admin") },
      ...(status.showCvDownload !== false
        ? [
            {
              id: "download-cv",
              label: t("Unduh CV (PDF)", "Download CV (PDF)"),
              hint: "PDF",
              icon: Download,
              run: () => {
                const link = document.createElement("a");
                link.href = CV_URL;
                link.download = "Suryani-Lestari-QA-CV.pdf";
                link.click();
              },
            },
          ]
        : []),
      {
        id: "toggle-lang",
        label: t("Ganti bahasa ke English", "Switch language to Indonesian"),
        hint: language === "id" ? "EN" : "ID",
        icon: Languages,
        run: () => setLanguage(language === "id" ? "en" : "id"),
      },
      {
        id: "toggle-theme",
        label: theme === "dark" ? t("Mode Terang", "Light Mode") : t("Mode Gelap", "Dark Mode"),
        hint: theme === "dark" ? "Light" : "Dark",
        icon: theme === "dark" ? Sun : Moon,
        run: () => toggleTheme(),
      },
    ],
    [language, navigate, setLanguage, status.showCvDownload, t, theme, toggleTheme]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.hint?.toLowerCase().includes(q) ?? false)
    );
  }, [items, query]);

  const execute = (item: ActionItem) => {
    setOpen(false);
    setQuery("");
    item.run();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
      }}
    >
      <DialogContent className="max-w-lg p-0 overflow-hidden">
        <DialogHeader className="sr-only">
          <DialogTitle>{t("Navigasi Cepat", "Quick Navigation")}</DialogTitle>
          <DialogDescription>
            {t("Cari halaman atau aksi cepat portofolio.", "Search portfolio pages or quick actions.")}
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center border-b border-border px-3">
          <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Ketik halaman atau perintah…", "Type a page or command…")}
            aria-label={t("Cari navigasi cepat", "Search quick navigation")}
            className="border-0 bg-transparent shadow-none focus-visible:ring-0"
            autoFocus
          />
        </div>
        <ul className="max-h-72 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-muted-foreground">
              {t("Tidak ada hasil.", "No results found.")}
            </li>
          ) : (
            filtered.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => execute(item)}
                  className="flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-accent hover:text-primary focus-visible:bg-accent focus-visible:outline-none"
                >
                  <span className="flex items-center gap-2.5">
                    <item.icon aria-hidden={true} className="h-4 w-4 text-primary" />
                    <span>{item.label}</span>
                  </span>
                  {item.hint && (
                    <span className="font-mono text-xs text-muted-foreground">{item.hint}</span>
                  )}
                </button>
              </li>
            ))
          )}
        </ul>
      </DialogContent>
    </Dialog>
  );
};

export default CommandPalette;
