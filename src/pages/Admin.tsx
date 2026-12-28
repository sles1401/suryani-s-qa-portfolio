import { useEffect, useState } from "react";
import { CheckCircle2, Lock, LogOut, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PageLayout from "@/components/layout/PageLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAvailability } from "@/contexts/AvailabilityContext";
import { usePageMeta } from "@/hooks/use-page-meta";
import { useToast } from "@/hooks/use-toast";
import {
  getAvailabilityPresentation,
  type AvailabilityMode,
} from "@/lib/availability";

const MODES: {
  id: AvailabilityMode;
  titleId: string;
  titleEn: string;
  descId: string;
  descEn: string;
}[] = [
  {
    id: "open_fulltime",
    titleId: "Open to Work (Full-time / Kontrak)",
    titleEn: "Open to Work (Full-time / Contract)",
    descId: "Tersedia untuk posisi QA penuh waktu, kontrak, remote atau on-site.",
    descEn: "Available for full-time or contract QA roles, remote or on-site.",
  },
  {
    id: "open_project",
    titleId: "Open for Side Projects (Freelance)",
    titleEn: "Open for Side Projects (Freelance)",
    descId: "Saat ini sudah bekerja, tetapi terbuka untuk proyek QA sampingan / part-time.",
    descEn: "Currently employed, open to side / part-time QA freelance projects.",
  },
  {
    id: "unavailable",
    titleId: "Belum Tersedia",
    titleEn: "Currently Unavailable",
    descId: "Sedang fokus pada pekerjaan saat ini dan belum menerima proyek baru.",
    descEn: "Focused on current commitments and not taking new roles or projects.",
  },
];

const Admin = () => {
  const { t } = useLanguage();
  const { status, setStatus } = useAvailability();
  const { toast } = useToast();

  usePageMeta({
    title: t("Admin Status | Suryani Lestari", "Admin Status | Suryani Lestari"),
    description: t(
      "Panel admin untuk mengatur status ketersediaan kerja dan proyek sampingan.",
      "Admin panel to manage work and side-project availability status."
    ),
    path: "/admin",
  });

  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [mode, setMode] = useState<AvailabilityMode>(status.mode);
  const [noteId, setNoteId] = useState(status.noteId ?? "");
  const [noteEn, setNoteEn] = useState(status.noteEn ?? "");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setMode(status.mode);
    setNoteId(status.noteId ?? "");
    setNoteEn(status.noteEn ?? "");
  }, [status]);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch("/api/admin/status", { headers: { Accept: "application/json" } });
        if (res.ok) {
          const data = (await res.json()) as { authenticated?: boolean };
          setAuthenticated(Boolean(data.authenticated));
        }
      } catch {
        // Ignore in offline/local Vite dev mode
      } finally {
        setChecking(false);
      }
    };
    void checkSession();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/status", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ action: "login", password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(
          data.error === "admin_not_configured"
            ? t(
                "ADMIN_PASSWORD belum diatur di environment Vercel.",
                "ADMIN_PASSWORD is not configured in Vercel environment variables."
              )
            : t("Password salah.", "Invalid password.")
        );
        return;
      }
      setAuthenticated(true);
      setPassword("");
      toast({ title: t("Berhasil masuk", "Signed in") });
    } catch {
      setErrorMsg(t("Gagal menghubungi server.", "Could not reach the server."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/status", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ action: "update", mode, noteId, noteEn }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        status?: { mode: AvailabilityMode; noteId?: string; noteEn?: string; updatedAt?: string };
      };
      if (!res.ok || !data.ok || !data.status) {
        setErrorMsg(
          data.error === "storage_not_configured"
            ? t(
                "UPSTASH_REDIS_REST_URL / TOKEN belum diatur di Vercel.",
                "UPSTASH_REDIS_REST_URL / TOKEN is not configured in Vercel."
              )
            : t("Gagal menyimpan status.", "Failed to save status.")
        );
        return;
      }
      setStatus(data.status);
      toast({
        title: t("Status diperbarui", "Status updated"),
        description: t(
          "Pengunjung sekarang melihat status ketersediaan terbaru.",
          "Visitors now see the updated availability status."
        ),
      });
    } catch {
      setErrorMsg(t("Gagal menghubungi server.", "Could not reach the server."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    }).catch(() => undefined);
    setAuthenticated(false);
    toast({ title: t("Sudah keluar", "Signed out") });
  };

  const preview = getAvailabilityPresentation({ mode, noteId, noteEn }, t);

  return (
    <PageLayout>
      <section className="py-20">
        <div className="container mx-auto max-w-2xl px-6">
          <div className="rounded-2xl border border-border/60 bg-card p-6 sm:p-8 shadow-card">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck aria-hidden="true" className="h-5 w-5 text-primary" />
                <h1 className="font-display text-2xl font-semibold text-foreground">
                  {t("Dashboard Status Portofolio", "Portfolio Status Dashboard")}
                </h1>
              </div>
              {authenticated && (
                <Button type="button" variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut className="mr-1.5 h-4 w-4" />
                  {t("Keluar", "Sign out")}
                </Button>
              )}
            </div>

            {checking ? (
              <p className="text-sm text-muted-foreground">
                {t("Memeriksa sesi…", "Checking session…")}
              </p>
            ) : !authenticated ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {t(
                    "Masuk sebagai admin untuk mengubah status Open to Work / Side Project yang tampil ke pengunjung.",
                    "Sign in as admin to update the Open to Work / Side Project status shown to visitors."
                  )}
                </p>
                <div>
                  <Label htmlFor="admin-password">{t("Password Admin", "Admin Password")}</Label>
                  <Input
                    id="admin-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="mt-1.5"
                    autoComplete="current-password"
                  />
                </div>
                {errorMsg && <p className="text-sm text-destructive-text">{errorMsg}</p>}
                <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
                  <Lock className="mr-2 h-4 w-4" />
                  {submitting ? t("Memproses…", "Signing in…") : t("Masuk", "Sign in")}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleSave} className="space-y-6">
                <div className="space-y-3">
                  <Label>{t("Mode Ketersediaan", "Availability Mode")}</Label>
                  {MODES.map((item) => {
                    const active = mode === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setMode(item.id)}
                        className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                          active
                            ? "border-primary bg-accent/50"
                            : "border-border bg-background hover:border-primary/40"
                        }`}
                      >
                        <CheckCircle2
                          aria-hidden="true"
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            active ? "text-primary" : "text-muted-foreground/40"
                          }`}
                        />
                        <div>
                          <p className="text-sm font-semibold text-foreground">
                            {t(item.titleId, item.titleEn)}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {t(item.descId, item.descEn)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="note-id" className="text-xs">
                      {t("Catatan Kustom (ID, opsional)", "Custom Note (ID, optional)")}
                    </Label>
                    <Input
                      id="note-id"
                      value={noteId}
                      onChange={(e) => setNoteId(e.target.value)}
                      placeholder={t("Kosongkan untuk teks bawaan", "Leave blank for default")}
                      className="mt-1"
                      maxLength={140}
                    />
                  </div>
                  <div>
                    <Label htmlFor="note-en" className="text-xs">
                      {t("Catatan Kustom (EN, opsional)", "Custom Note (EN, optional)")}
                    </Label>
                    <Input
                      id="note-en"
                      value={noteEn}
                      onChange={(e) => setNoteEn(e.target.value)}
                      placeholder="Leave blank for default"
                      className="mt-1"
                      maxLength={140}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-border/60 bg-muted/30 p-4">
                  <p className="mb-2 text-xs font-mono uppercase tracking-wider text-muted-foreground">
                    {t("Pratinjau Tampilan Pengunjung", "Visitor Badge Preview")}
                  </p>
                  <div
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium ${preview.badgeClass}`}
                  >
                    <span aria-hidden="true" className={`h-2 w-2 rounded-full ${preview.dotClass}`} />
                    <span>{preview.label}</span>
                  </div>
                </div>

                {errorMsg && <p className="text-sm text-destructive-text">{errorMsg}</p>}

                <Button type="submit" disabled={submitting}>
                  {submitting ? t("Menyimpan…", "Saving…") : t("Simpan Perubahan", "Save Changes")}
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

export default Admin;
