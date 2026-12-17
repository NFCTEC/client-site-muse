import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import {
  fetchDisplayConfig,
  fetchProducts,
  fetchSolutions,
  type CmsProduct,
  type CmsSolution,
} from "@/lib/cms";
import { filterByDisplayConfig, isModuleEnabled } from "@/lib/display-config";
import { featuredSellableProducts, mergeCatalogProducts } from "@/lib/products-catalog";
import { absLocaleUrl, type Locale } from "@/lib/locale";
import { hreflangLinks } from "@/lib/seo";
import { itemListJsonLd, jsonLdScript, socialMeta } from "@/lib/product-seo";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { SectionHeader } from "@/components/SectionHeader";
import { CtaBand } from "@/components/CtaBand";

import * as LucideIcons from "lucide-react";

const procurementFaq = {
  en: [
    { q: "Can NFCTEC manufacture custom NFC tags and smart cards?", a: "Yes. We support OEM/ODM NFC labels and smart cards with custom dimensions, artwork, chip selection and personalization requirements. Share your specifications for a tailored quotation." },
    { q: "Do you support NTAG424 DNA secure personalization?", a: "Yes. NFCTEC provides NTAG424 DNA personalization, Secure Dynamic Messaging (SDM) configuration, key management workflows and server-side authentication integration." },
    { q: "Can you make tamper-evident NFC security labels?", a: "We offer custom NFC security label projects, including NTAG424 DNA TagTamper options. Final construction, antenna design and tamper performance depend on the packaging and application." },
    { q: "How can I request a quotation?", a: "Send your product type, dimensions, chip requirements, artwork, quantity and destination through the inquiry form. Our team will review your project requirements." },
  ],
  zh: [
    { q: "NFCTEC 可以定制 NFC 标签和智能卡吗？", a: "可以。我们提供 NFC 标签与智能卡 OEM/ODM 定制，包括尺寸、印刷设计、芯片选型及个人化要求。请提供规格以获取针对性报价。" },
    { q: "支持 NTAG424 DNA 安全个人化吗？", a: "支持。NFCTEC 提供 NTAG424 DNA 个人化、SDM 安全动态消息配置、密钥管理流程及服务端认证集成。" },
    { q: "可以生产 NFC 防拆防伪标签吗？", a: "我们提供定制 NFC 安全标签方案，包括 NTAG424 DNA TagTamper 选项。最终结构、天线设计和防拆效果需要结合包装及应用场景确认。" },
    { q: "如何获取定制报价？", a: "请通过询价表单提供产品类型、尺寸、芯片要求、设计文件、数量和收货国家，我们将评估您的项目需求。" },
  ],
} as const;

export const Route = createFileRoute("/$locale/")({
  loader: async ({ params }) => {
    const locale = params.locale as Locale;
    const config = await fetchDisplayConfig(locale);
    const [products, solutions] = await Promise.all([
      fetchProducts(locale),
      fetchSolutions(locale),
    ]);

    const filteredProducts = mergeCatalogProducts(
      filterByDisplayConfig(products, config.modules.products),
      locale,
    );
    const filteredSolutions = filterByDisplayConfig(solutions, config.modules.solutions);

    return {
      modules: {
        products: isModuleEnabled(config, "products"),
        solutions: isModuleEnabled(config, "solutions"),
        contact: isModuleEnabled(config, "contact"),
      },
      products: featuredSellableProducts(filteredProducts, 4),
      solutions: filteredSolutions.slice(0, 3),
    };
  },
  head: ({ params, loaderData }) => {
    const locale = params.locale as Locale;
    const url = absLocaleUrl(locale, "/");
    const zh = locale === "zh";
    const title = zh
      ? "NFCTEC｜NFC 标签与智能卡制造商 · 安全发行方案"
      : "NFCTEC | Custom NFC Tag & Smart Card Manufacturer";
    const description = zh
      ? "NFCTEC 提供 NFC 标签、智能卡、防拆防伪标签 OEM/ODM 定制制造，以及 NTAG424 DNA 安全个人化、密钥管理和在线验真解决方案。欢迎询价。"
      : "Custom NFC tags, smart cards and tamper-evident security labels from NFCTEC. OEM/ODM manufacturing, NTAG424 DNA secure personalization, key management and authentication solutions. Request a quote.";
    const products = loaderData?.products ?? [];
    return {
      meta: socialMeta({ title, description, url, locale }),
      links: [{ rel: "canonical", href: url }, ...hreflangLinks("/")],
      scripts: [
        jsonLdScript({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: procurementFaq[zh ? "zh" : "en"].map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })) }),
        ...(products.length > 0 ? [
              jsonLdScript(
                itemListJsonLd(
                  title,
                  description,
                  url,
                  products.map((p) => ({
                    name: p.name,
                    url: absLocaleUrl(locale, p.hasDetailPage ? `/products/${p.slug}` : "/products"),
                  })),
                ),
              ),
            ] : []),
      ],
    };
  },
  component: Home,
});

function getIcon(name: string): LucideIcon {
  const icons = LucideIcons as unknown as Record<string, LucideIcon>;
  return icons[name] ?? LucideIcons.Boxes;
}

function Home() {
  const { tr } = useI18n();
  const { locale } = Route.useParams();
  const { products, solutions, modules } = Route.useLoaderData();

  const heroPrimary =
    modules.contact
      ? { to: "/$locale/inquiry" as const, label: tr("nav.getQuote"), params: { locale } }
      : modules.products
        ? { to: "/$locale/products" as const, label: tr("hero.cta1"), params: { locale } }
        : modules.solutions
          ? { to: "/$locale/solutions" as const, label: tr("home.viewAll.solutions"), params: { locale } }
          : null;

  const whyItems = [
    {
      t: locale === "zh" ? "智能卡印刷与层压" : "Card Printing & Lamination",
      d: locale === "zh" ? "根据卡面设计选择材料和表面工艺。先打样确认颜色、厚度和读卡性能，再批量生产。" : "Choose the material and finish for your artwork. Check the sample for color, thickness and reader compatibility before the production run.",
    },
    {
      t: locale === "zh" ? "NFC 标签生产" : "NFC Label Production",
      d: locale === "zh" ? "根据粘贴表面和包装尺寸选择天线、面材和背胶。使用自动贴标机时，还需确认卷向和标签间距。" : "Match the antenna, face material and adhesive to your packaging. For automatic labeling, specify the roll direction and label spacing.",
    },
    {
      t: locale === "zh" ? "编码与质量检测" : "Encoding & Quality Checks",
      d: locale === "zh" ? "按项目要求核对写入数据和读取结果。需要追溯时，可提供芯片 UID 与产品序列号的对应文件。" : "Check encoded data and read performance against your specifications. For traceability, request a file matching each chip UID to its product serial number.",
    },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-background via-surface to-primary/10 pt-24 pb-10 sm:pt-28 lg:pt-32 lg:pb-20">
        <div className="relative mx-auto max-w-7xl px-6 lg:px-10 w-full">
          <div className="grid lg:grid-cols-[0.94fr_1.06fr] gap-8 lg:gap-12 items-center">
            <div className="text-center lg:text-left">
              <p className="inline-flex items-center gap-3 text-xs font-semibold tracking-widest text-primary before:h-0.5 before:w-8 before:bg-current">{locale === "zh" ? "深圳 · OEM / ODM 定制生产" : "SHENZHEN, CHINA  ·  OEM / ODM"}</p>
              <h1 className="mt-4 section-hero-title text-balance font-bold tracking-tight whitespace-pre-line">
                {locale === "zh" ? "智能卡与 NFC 标签" : "Smart Card & NFC Tag"}
                <span className="block text-primary">{locale === "zh" ? "制造与解决方案" : "Manufacturer"}</span>
              </h1>
              <p className="mt-4 text-base lg:text-lg text-muted-foreground leading-relaxed max-w-xl mx-auto lg:mx-0">
                {locale === "zh" ? "定制门禁卡、票卡和防伪标签，提供打样、批量编码与在线验真服务。" : "Custom cards and NFC labels for access, ticketing and product authentication, from printed samples to encoded batches."}
              </p>
              <div className="mt-6 flex flex-wrap gap-3 justify-center lg:justify-start">
                {heroPrimary && (
                  <Link
                    to={heroPrimary.to}
                    params={heroPrimary.params}
                    className="inline-flex items-center gap-2 rounded-md bg-primary text-primary-foreground px-6 py-3 text-sm font-semibold hover:opacity-90 transition-opacity"
                  >
                    {heroPrimary.label} <ArrowRight size={16} />
                  </Link>
                )}
                {modules.products && heroPrimary?.to !== "/$locale/products" && (
                  <Link
                    to="/$locale/products"
                    params={{ locale }}
                    className="inline-flex items-center gap-2 rounded-md border border-border-strong bg-background px-6 py-3 text-sm font-medium hover:border-primary hover:text-primary transition-colors"
                  >
                    {locale === "zh" ? "浏览产品" : "Explore Products"} <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            </div>

            <figure className="mx-auto w-full max-w-[680px] overflow-hidden rounded-xl">
              <img
                src="/images/hero-products.webp"
                alt={locale === "zh" ? "智能卡、腕带、钥匙扣及卷装 NFC 标签" : "Smart cards, wristband, key fob and NFC label roll"}
                width={1515}
                height={289}
                fetchPriority="high"
                className="aspect-[16/5] w-full object-cover object-left"
              />
            </figure>
          </div>
        </div>
      </section>

      {/* Featured products */}
      {modules.products && products.length > 0 && (
        <section className="py-10 lg:py-14">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <SectionHeader
              title={tr("home.featured.products")}
              action={
                <Link
                  to="/$locale/products"
                  params={{ locale }}
                  className="inline-flex items-center gap-1 text-sm text-primary hover:gap-2 transition-all shrink-0"
                >
                  {tr("home.viewAll.products")} <ArrowRight size={14} />
                </Link>
              }
            />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {products.map((p: CmsProduct) => {
                const Icon = getIcon(p.icon);
                const linkProps = p.hasDetailPage
                  ? { to: "/$locale/products/$slug" as const, params: { locale, slug: p.slug } }
                  : modules.contact
                    ? { to: "/$locale/inquiry" as const, params: { locale } }
                    : { to: "/$locale/products" as const, params: { locale } };
                return (
                  <Link
                    key={p.id}
                    {...linkProps}
                    className="group min-w-0"
                  >
                    {p.heroImage ? (
                       <div className="mb-4 aspect-[3/2] overflow-hidden rounded-lg bg-white">
                         <img src={p.heroImage} alt={p.name} width={480} height={360} loading="lazy" decoding="async" className="h-full w-full object-contain motion-safe:transition-transform motion-safe:group-hover:scale-105" />
                       </div>
                     ) : (
                       <div className="w-11 h-11 rounded-lg bg-surface border border-border grid place-items-center mb-4">
                         <Icon size={18} className="text-primary" />
                       </div>
                     )}
                    <h3 className="font-display text-sm sm:text-base font-semibold [overflow-wrap:anywhere] group-hover:text-primary transition-colors">
                      {p.name}
                    </h3>

                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Production */}
      <section className="bg-[#0b293b] py-12 text-white lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-9 px-6 lg:grid-cols-[2fr_3fr] lg:gap-16 lg:px-10">
          <div>
            <p className="text-xs font-semibold tracking-widest text-cyan-200">{locale === "zh" ? "生产与品控" : "PRODUCTION & QUALITY"}</p>
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-balance text-white lg:text-4xl">
              {locale === "zh" ? "从印刷打样到出货检测" : "From Printing to Final Inspection"}
            </h2>
            <img src="/images/rfid-production.webp" alt={locale === "zh" ? "卷装标签生产线" : "Roll label production line"} width={495} height={236} loading="lazy" className="mt-6 w-full rounded-lg" />
          </div>
          <div className="divide-y divide-white/20">
            {whyItems.map((item) => (
              <article key={item.t} className="py-5 first:pt-0 last:pb-0">
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">{item.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200">{item.d}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Featured industry solutions follow product discovery */}
      {modules.solutions && solutions.length > 0 && (
        <section className="py-10 lg:py-14">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <SectionHeader
              title={tr("home.featured.solutions")}
              action={
                <Link
                  to="/$locale/solutions"
                  params={{ locale }}
                  className="inline-flex items-center gap-1 text-sm text-primary hover:gap-2 transition-all shrink-0"
                >
                  {tr("home.viewAll.solutions")} <ArrowRight size={14} />
                </Link>
              }
            />
            <div className="grid gap-x-8 md:grid-cols-3">
              {solutions.map((s: CmsSolution) => (
                <Link key={s.slug} to="/$locale/solutions/$slug" params={{ locale, slug: s.slug }}
                  className="flex items-center justify-between gap-4 border-t border-border py-5 font-semibold hover:text-primary">
                  {s.name} <ArrowRight size={18} className="shrink-0 text-primary" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Buyer FAQ: visible answers match structured data and preserve existing pages. */}
      <section className="py-10 lg:py-14 bg-surface">
        <div className="mx-auto max-w-5xl px-6 lg:px-10">
          <div className="mb-8">
            <p className="section-label">{locale === "zh" ? "采购常见问题" : "BUYER FAQ"}</p>
            <h2 className="mt-3 font-display text-3xl font-semibold">{locale === "zh" ? "定制 NFC 产品常见问题" : "Custom NFC Manufacturing FAQs"}</h2>
          </div>
          <div className="divide-y divide-border border-y border-border">
            {procurementFaq[locale === "zh" ? "zh" : "en"].map((item) => (
              <details key={item.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 font-display text-base font-semibold hover:text-primary [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span aria-hidden="true" className="text-2xl font-normal text-primary group-open:rotate-45">+</span>
                </summary>
                <p className="max-w-3xl pb-6 leading-relaxed text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
          {modules.contact && (
            <div className="mt-8">
              <Link to="/$locale/inquiry" params={{ locale }} className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90">
                {locale === "zh" ? "提交定制需求" : "Request a Custom Quote"} <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </section>

      <CtaBand />
    </>
  );
}
