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
      ? "NFCTEC｜智能卡与 NFC 标签制造商 · 软硬件开发与系统集成"
      : "Smart Card & NFC Tag Manufacturer | Custom Systems | NFCTEC";
    const description = zh
      ? "NFCTEC 提供智能卡和 NFC 标签定制生产、读写器与嵌入式硬件开发、软件系统开发及集成，支持安全发行与在线验真。"
      : "NFCTEC manufactures smart cards and NFC tags and develops custom readers, firmware, software and APIs for secure issuance, authentication and system integration.";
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

  const productionSteps = locale === "zh"
    ? [
        ["印刷与层压", "打样确认颜色、表面工艺和卡片厚度。"],
        ["标签定制", "根据包装材质和粘贴位置选择天线与背胶。"],
        ["编码与检测", "核对写入数据和读卡效果，可提供 UID 对照表。"],
      ]
    : [
        ["Card printing", "Approve color, finish and thickness on a sample card."],
        ["Label design", "Match the antenna and adhesive to your packaging."],
        ["Secure encoding", "Check read performance and encoded data. UID reports are available on request."],
      ];

  return (
    <>
      {/* Hero */}
      <section className="overflow-hidden bg-gradient-to-b from-background via-[#faf9ff] to-[#edf2ff] dark:via-background pt-12 dark:to-surface sm:pt-16 lg:pt-20">
        <div className="mx-auto max-w-7xl px-5 text-center">
          <div className="mx-auto max-w-5xl">
            <div>
              <h1 className="text-balance font-display text-[clamp(2.125rem,5vw,4rem)] font-semibold leading-[1.08] tracking-[-0.04em]">
                {locale === "zh" ? "智能卡、NFC 标签与系统解决方案" : "Smart Cards, NFC Tags & Systems"}
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-balance text-base leading-relaxed text-muted-foreground sm:text-lg">
                {locale === "zh" ? "我们生产智能卡和 NFC 标签，按需开发读写器、嵌入式硬件及软件系统，并与您的现有平台集成。" : "We manufacture cards and tags, develop custom readers and embedded hardware, and integrate software with your systems."}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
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
                    className="inline-flex items-center gap-2 px-3 py-3 text-sm font-semibold hover:text-primary transition-colors"
                  >
                    {locale === "zh" ? "浏览产品" : "Explore Products"} <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            </div>

            <figure className="mx-auto mt-7 w-full max-w-[850px] sm:mt-9">
              <img
                src="/images/hero-products.webp"
                alt={locale === "zh" ? "智能卡、腕带、钥匙扣及卷装 NFC 标签" : "Smart cards, wristband, key fob and NFC label roll"}
                width={1515}
                height={289}
                fetchPriority="high"
                className="block aspect-[13/4] w-full object-cover object-left [mask-image:linear-gradient(to_right,transparent,black_9%,black_96%,transparent),linear-gradient(to_bottom,transparent,black_9%,black_94%,transparent)] [mask-composite:intersect]"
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
            <div className="grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4 lg:gap-8">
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
                       <div className="mb-4 aspect-[3/2] overflow-hidden rounded-lg bg-white ring-1 ring-border">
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
      <section className="bg-surface py-10 lg:py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-6 lg:grid-cols-2 lg:gap-16 lg:px-10">
          <img src="/images/rfid-production.webp" alt={locale === "zh" ? "卷装标签生产线" : "Roll label production line"} width={495} height={236} loading="lazy" className="w-full rounded-lg" />
          <div>
            <h2 className="mb-4 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              {locale === "zh" ? "生产与质量控制" : "Manufacturing & Quality Control"}
            </h2>
            <dl className="divide-y divide-border">
              {productionSteps.map(([title, detail]) => (
                <div key={title} className="grid gap-1 py-4 text-sm leading-relaxed sm:grid-cols-[9rem_1fr] sm:gap-5">
                  <dt className="font-semibold">{title}</dt>
                  <dd className="text-muted-foreground">{detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Featured industry solutions follow product discovery */}
      {modules.solutions && solutions.length > 0 && (
        <section className="py-10 lg:py-14">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <SectionHeader
              title={locale === "zh" ? "行业解决方案" : "Industry Solutions"}
              sub={locale === "zh" ? "可单独开发硬件、固件或应用，也可交付包含设备、后台和 API 的完整系统。" : "Choose the components you need, from firmware and apps to complete systems with devices, backend services and APIs."}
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
        <div className="mx-auto max-w-7xl px-6 lg:px-10 md:grid md:grid-cols-[1fr_2fr] md:grid-rows-[auto_1fr] md:gap-x-10">
          <div className="mb-5">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold">{locale === "zh" ? "采购常见问题" : "Buyer FAQs"}</h2>
          </div>
          <div className="divide-y divide-border border-y border-border md:row-span-2">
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
            <div className="mt-8 md:mt-0 md:self-start">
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
