import { Link } from "react-router-dom";
import { Mail, Linkedin, Github, Lock, MapPin } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAvailability } from "@/contexts/AvailabilityContext";
import { getAvailabilityPresentation } from "@/lib/availability";
import { EMAIL, GITHUB_URL, LINKEDIN_URL, PORTFOLIO_CI_URL } from "@/lib/links";
import { trackEvent } from "@/lib/analytics";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { t } = useLanguage();
  const { status } = useAvailability();
  const availability = getAvailabilityPresentation(status, t);

  return (
    <footer className="bg-muted/30 border-t border-border/50">
      <div className="container mx-auto px-6 lg:px-8 py-12">
        <div className="mb-10 flex flex-col gap-6 border-b border-border/50 pb-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div
              className={`mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium ${availability.badgeClass}`}
            >
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${availability.dotClass}`} />
              {availability.label}
            </div>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-3 min-w-0">
                <Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                <a
                  href={`mailto:${EMAIL}`}
                  onClick={() => trackEvent("email_click", { location: "footer" })}
                  className="break-all text-foreground hover:text-primary transition-colors"
                >
                  {EMAIL}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                <span className="text-muted-foreground">
                  {t("Bandung, Indonesia (WIB)", "Bandung, Indonesia (WIB)")}
                </span>
              </li>
            </ul>
          </div>
          <div className="flex flex-col gap-2 text-sm sm:items-end">
            <Link to="/how-i-test" className="font-medium text-primary hover:underline">
              {t("Cara saya menguji", "How I test")}
            </Link>
            <Link to="/contact" className="text-muted-foreground hover:text-primary hover:underline">
              {t("Kirim pesan", "Send a message")}
            </Link>
          </div>
        </div>



        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand */}
          <div className="text-center md:text-left">
            <Link 
              to="/" 
              className="font-display text-lg font-semibold text-foreground hover:text-primary transition-colors"
            >
              Suryani Lestari
            </Link>
            <p className="text-sm text-muted-foreground mt-1">
              Software Quality Assurance
            </p>
          </div>

          {/* Social Links */}
          <div className="flex items-center gap-4">
            <a
               href={`mailto:${EMAIL}`}
              onClick={() => trackEvent("email_click", { location: "footer_icon" })}
              className="p-2 rounded-full bg-accent hover:bg-primary hover:text-primary-foreground transition-colors"
              aria-label="Email"
            >
              <Mail className="h-4 w-4" />
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("linkedin_click", { location: "footer_icon" })}
              className="p-2 rounded-full bg-accent hover:bg-primary hover:text-primary-foreground transition-colors"
              aria-label="LinkedIn"
            >
              <Linkedin className="h-4 w-4" />
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full bg-accent hover:bg-primary hover:text-primary-foreground transition-colors"
              aria-label="GitHub"
            >
              <Github className="h-4 w-4" />
            </a>
          </div>

          {/* Copyright + subtle admin entry */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <p>© {currentYear} Suryani Lestari</p>
            <Link
              to="/admin"
              aria-label={t("Panel Admin", "Admin Panel")}
              title={t("Panel Admin", "Admin Panel")}
              className="rounded p-1 text-muted-foreground/60 hover:text-primary transition-colors"
            >
              <Lock aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* QA status line */}
        <div className="mt-8 pt-6 border-t border-border/50 flex justify-center">
          <a
            href={PORTFOLIO_CI_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 text-xs font-mono text-muted-foreground tracking-wide hover:text-primary transition-colors"
          >
            <span className="status-dot inline-block h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            <span>
              {t(
                "Audit: axe-core 0 pelanggaran kritis · Lighthouse & budget bundle di CI",
                "Audit: 0 critical axe violations · Lighthouse & bundle budgets in CI"
              )}
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
