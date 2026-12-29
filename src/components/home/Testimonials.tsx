import { Quote } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ScrollReveal, ScrollRevealGroup, ScrollRevealItem } from "@/components/ScrollReveal";

type Testimonial = {
  name: string;
  roleId: string;
  roleEn: string;
  quoteId: string;
  quoteEn: string;
};

const TESTIMONIALS: Testimonial[] = [
  {
    name: "Rayhan",
    roleId: "Frontend Developer",
    roleEn: "Frontend Developer",
    quoteId:
      "Bekerja bareng Suryani sangat membantu alur kerja saya sebagai FE karena pencatatan dan tracking tiketnya rapi, terstruktur, serta fast response saat ada update maupun perbaikan bug. Ia juga sangat kooperatif dan responsif ketika proses retest serta handoff fitur. Laporan masalahnya yang jelas dan to the point benar-benar mempercepat proses debugging di sisi saya.",
    quoteEn:
      "Working with Suryani has been a great experience for me as a Frontend Developer. She keeps ticket tracking neat and structured, responds quickly to updates and bug fixes, and stays cooperative and responsive during retesting and feature handoffs. Her clear, to-the-point bug reports really speed up my debugging process.",
  },
];

const Testimonials = () => {
  const { t } = useLanguage();

  return (
    <section id="testimonials" className="py-20 scroll-mt-28 border-t border-border/50 bg-muted/20">
      <div className="container mx-auto px-6 lg:px-8">
        <ScrollReveal direction="up" className="max-w-2xl mb-10">
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-foreground mb-3">
            {t("Kata Rekan Tim", "Teammate Feedback")}
          </h2>
          <p className="text-muted-foreground">
            {t(
              "Pengalaman kolaborasi langsung dari engineer yang bekerja bersama saya.",
              "Direct collaboration feedback from engineers I work with."
            )}
          </p>
        </ScrollReveal>

        <ScrollRevealGroup className="grid gap-6 md:grid-cols-2">
          {TESTIMONIALS.map((item) => (
            <ScrollRevealItem
              key={item.name}
              className="flex flex-col justify-between rounded-2xl border border-border/60 bg-card p-6 shadow-card"
            >
              <div>
                <Quote aria-hidden="true" className="mb-4 h-5 w-5 text-primary/70" />
                <blockquote className="text-sm md:text-base text-foreground/90 leading-relaxed">
                  “{t(item.quoteId, item.quoteEn)}”
                </blockquote>
              </div>
              <figcaption className="mt-6 border-t border-border/50 pt-4">
                <p className="font-display text-base font-semibold text-foreground">{item.name}</p>
                <p className="text-xs text-muted-foreground">{t(item.roleId, item.roleEn)}</p>
              </figcaption>
            </ScrollRevealItem>
          ))}
        </ScrollRevealGroup>
      </div>
    </section>
  );
};

export default Testimonials;
