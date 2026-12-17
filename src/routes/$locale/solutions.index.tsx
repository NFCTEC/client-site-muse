import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { fetchDisplayConfig, fetchSolutions, type CmsSolution } from "@/lib/cms";
import { filterByDisplayConfig } from "@/lib/display-config";
import * as LucideIcons from "lucide-react";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { absLocaleUrl, type Locale } from "@/lib/locale";
import { hreflangLinks } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { PageSection } from "@/components/PageSection";
import { CtaBand } from "@/components/CtaBand";
import { SolutionVisual } from "@/components/SolutionVisual";

export const Route = createFileRoute("/$locale/solutions/")({
  loader: async ({ params }) => {
    const locale = params.locale as Locale;
    const config = await fetchDisplayConfig(locale);
    const moduleConfig = config.modules.solutions;
    if (!moduleConfig.enabled) throw notFound();
    const solutions = await fetchSolutions(locale);
    return { solutions: filterByDisplayConfig(solutions, moduleConfig) };
  },
  head: ({ params }) => {
    const locale = params.locale as Locale;
    const url = absLocaleUrl(locale, "/solutions");
    const zh = locale === "zh";
    const title = zh
      ? "NFC 与智能卡行业应用方案 | NFCTEC"
      : "NFC & Smart Card Solutions by Application | NFCTEC";
    const description = zh
      ? "探索 NFC 与智能卡在品牌防伪、门禁、身份识别和智能产品中的应用，支持定制制造与安全编码。"
      : "Explore NFC and smart-card applications for brand authentication, access control, identification and connected products, with custom manufacturing and encoding support.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:type", content: "website" },
      ],
      links: [{ rel: "canonical", href: url }, ...hreflangLinks("/solutions")],
    };
  },
  component: SolutionsIndex,
});

const applicationBanners: Partial<Record<string, string>> = {
  access: "/images/application-access-control.webp",
  health: "/images/application-healthcare.webp",
  iot: "/images/application-industrial-iot.webp",
  banking: "/images/application-payment-banking.webp",
  brand: "/images/application-product-authentication.webp",
  transit: "/images/application-transit-ticketing.webp",
};

const iconBySlug: Record<string, keyof typeof LucideIcons> = {
  banking: "Wallet",
  transit: "Train",
  gov: "Landmark",
  access: "KeyRound",
  health: "HeartPulse",
  iot: "Boxes",
  brand: "ShieldCheck",
  retail: "ShoppingBag",
  auto: "Car",
  wallet: "Smartphone",
  security: "Fingerprint",
};

function SolutionsIndex() {
  const { tr } = useI18n();
  const { solutions } = Route.useLoaderData();
  const { locale } = Route.useParams();

  return (
    <>
      <PageHero
        eyebrow={tr("ind.eyebrow")}
        title={tr("ind.title")}
        subtitle={tr("ind.sub")}
      />

      <PageSection spacing="main">
        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
          {solutions.map((ind: CmsSolution) => {
            const banner = applicationBanners[ind.slug];
            const iconName = iconBySlug[ind.slug] ?? "Boxes";
            const Icon = (LucideIcons as unknown as Record<string, LucideIcon>)[iconName] ?? LucideIcons.Boxes;
            return (
              <Link
                key={ind.slug}
                to="/$locale/solutions/$slug"
                params={{ locale, slug: ind.slug }}
                className="group flex flex-col rounded-xl border border-border bg-card overflow-hidden hover:border-primary/40 hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary transition-shadow"
              >
                {banner ? (
                  <div className="aspect-[3/1] overflow-hidden bg-surface">
                    <img src={banner} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105" />
                  </div>
                ) : (
                  <SolutionVisual slug={ind.slug} src={ind.heroImage} alt={ind.name} icon={ind.icon} className="aspect-[3/1]" />
                )}
                <div className="p-5 sm:p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-3">
                    <div className="hidden sm:grid w-10 h-10 shrink-0 rounded-lg bg-primary/10 place-items-center">
                      <Icon size={20} className="text-primary" />
                    </div>
                    <div>
                      <h2 className="font-display text-xl lg:text-2xl tracking-tight [overflow-wrap:anywhere]">{ind.name}</h2>

                    </div>
                  </div>
                  <p className="mt-4 text-sm text-muted-foreground leading-relaxed">{ind.tagline}</p>
                  {ind.capabilities.length > 0 && (
                    <ul className="mt-4 space-y-2 border-t border-border pt-4">
                      {ind.capabilities.slice(0, 3).map((c) => (
                        <li key={c.title} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span className="w-1 h-1 shrink-0 rounded-full bg-primary" />
                          {c.title}
                        </li>
                      ))}
                    </ul>
                  )}
                  <span className="mt-auto pt-6 inline-flex items-center gap-2 text-sm font-medium text-primary group-hover:gap-3 transition-all">
                    {tr("ind.learnMore")} <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </PageSection>

      <CtaBand />
    </>
  );
}
