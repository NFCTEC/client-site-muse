import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import {
  fetchDisplayConfig,
  fetchPosts,
  fetchProducts,
  fetchSolutions,
  toBlogPost,
  type CmsProduct,
  type CmsSolution,
} from "@/lib/cms";
import { filterByDisplayConfig, isModuleEnabled, type ModuleKey } from "@/lib/display-config";
import { featuredSellableProducts, mergeCatalogProducts } from "@/lib/products-catalog";
import { absLocaleUrl, type Locale } from "@/lib/locale";
import { hreflangLinks } from "@/lib/seo";
import { itemListJsonLd, jsonLdScript, socialMeta } from "@/lib/product-seo";
import {
  ArrowRight,
  Boxes,
  Car,
  Code2,
  Cpu,
  Fingerprint,
  HeartPulse,
  KeyRound,
  Landmark,
  Layers,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Train,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { SectionHeader } from "@/components/SectionHeader";
import { CtaBand } from "@/components/CtaBand";

import { SolutionVisual } from "@/components/SolutionVisual";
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
    const [products, solutions, posts] = await Promise.all([
      fetchProducts(locale),
      fetchSolutions(locale),
      fetchPosts(locale),
    ]);

    const filteredProducts = mergeCatalogProducts(
      filterByDisplayConfig(products, config.modules.products),
      locale,
    );
    const filteredSolutions = filterByDisplayConfig(solutions, config.modules.solutions);
    const filteredPosts = filterByDisplayConfig(posts, config.modules.blog);

    return {
      modules: {
        products: isModuleEnabled(config, "products"),
        solutions: isModuleEnabled(config, "solutions"),
        blog: isModuleEnabled(config, "blog"),
        platform: isModuleEnabled(config, "platform"),
        downloads: isModuleEnabled(config, "downloads"),
        contact: isModuleEnabled(config, "contact"),
      },
      products: featuredSellableProducts(filteredProducts, 4),
      solutions: filteredSolutions.slice(0, 3),
      solutionSlugs: new Set(filteredSolutions.map((s) => s.slug)),
      posts: filteredPosts.slice(0, 3).map(toBlogPost),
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

const protocolGroups = [
  {
    label: "proto.g1",
    items: [
      "EMV Contactless",
      "Apple Pay",
      "Apple VAS",
      "Apple ECP 2.0",
      "Google Pay",
      "Google Smart Tap",
      "UnionPay QuickPass",
      "Samsung Wallet",
    ],
  },
  {
    label: "proto.g2",
    items: ["NCI 1.0 / 2.0 / 2.2", "ISO 14443 Type A/B", "ISO 15693", "ISO 18092", "FeliCa", "PC/SC"],
  },
  {
    label: "proto.g3",
    items: ["ISO 7816", "JavaCard 3.1", "GlobalPlatform 2.3", "ICAO 9303", "PACE / BAC / EAC", "ePassport"],
  },
  {
    label: "proto.g4",
    items: ["NDEF Type 2/4/5", "LLCP / SNEP", "SUN Dynamic URL", "HCE", "Tag Reading / Writing", "Peer-to-Peer"],
  },
  {
    label: "proto.g5",
    items: ["FIDO2 / WebAuthn", "Passkeys", "U2F Security Keys", "CC EAL5+ / EAL6+", "PKCS#11", "Secure Channel"],
  },
  {
    label: "proto.g6",
    items: ["secp256k1", "ed25519", "BIP-32 / BIP-39", "Hardware Wallet", "Cold Storage Card", "On-card Signing"],
  },
  {
    label: "proto.g7",
    items: [
      "NTAG 213 / 215 / 216",
      "NTAG 424 DNA",
      "MIFARE Classic / Plus",
      "MIFARE Ultralight",
      "MIFARE DESFire EV2/EV3",
      "ST25 / ICODE SLIX",
    ],
  },
  {
    label: "proto.g8",
    items: [
      "NXP PN7160 (NCI 2.0)",
      "NXP PN7220 (NCI 2.2)",
      "NXP PN557 / PN5190",
      "NXP PN5180",
      "ST ST25R3916 / ST25R500",
      "NXP SE050 / SE051",
    ],
  },
] as const;

const industries = [
  { icon: Wallet, k: "ind.banking" },
  { icon: Train, k: "ind.transit" },
  { icon: Landmark, k: "ind.gov" },
  { icon: KeyRound, k: "ind.access" },
  { icon: HeartPulse, k: "ind.health" },
  { icon: Boxes, k: "ind.iot" },
  { icon: ShieldCheck, k: "ind.brand" },
  { icon: ShoppingBag, k: "ind.retail" },
  { icon: Car, k: "ind.auto" },
  { icon: Smartphone, k: "ind.wallet" },
  { icon: Fingerprint, k: "ind.security" },
] as const;

const stats = [
  { value: "20+", label: "stat.years" },
  { value: "50+", label: "stat.protocols" },
  { value: "500+", label: "stat.projects" },
  { value: "60+", label: "stat.countries" },
] as const;

// Silicon vendors and standards bodies we work with day-to-day.
// Text wordmarks (no image assets) — safe re: licensing, and looks
// clean in both light and dark themes.
const techPartners = [
  "NXP",
  "Infineon",
  "STMicro",
  "Sony FeliCa",
  "Broadcom",
  "Samsung",
  "Apple Wallet",
  "Google Pay",
  "EMVCo",
  "GlobalPlatform",
  "GSMA",
  "FIDO Alliance",
] as const;

const devTools = [
  { k: "tools.ntag.t", d: "tools.ntag.d", slug: "ntag424-tool" },
  { k: "tools.javacard.t", d: "tools.javacard.d", slug: "javacard-tool" },
] as const;

type PillarDef = {
  icon: LucideIcon;
  titleKey: "pillar.sw.title" | "pillar.hw.title" | "pillar.sol.title" | "pillar.dev.title";
  descKey: "pillar.sw.desc" | "pillar.hw.desc" | "pillar.sol.desc" | "pillar.dev.desc";
  module: ModuleKey;
  to: "/$locale/products" | "/$locale/platform" | "/$locale/solutions";
  search?: { tab: "sw" | "hw" };
};

const pillarDefs: PillarDef[] = [
  {
    icon: Cpu,
    titleKey: "pillar.hw.title",
    descKey: "pillar.hw.desc",
    module: "products",
    to: "/$locale/products",
    search: { tab: "hw" },
  },
  {
    icon: Code2,
    titleKey: "pillar.sw.title",
    descKey: "pillar.sw.desc",
    module: "products",
    to: "/$locale/products",
    search: { tab: "sw" },
  },
  {
    icon: Layers,
    titleKey: "pillar.sol.title",
    descKey: "pillar.sol.desc",
    module: "platform",
    to: "/$locale/platform",
  },
  {
    icon: Wrench,
    titleKey: "pillar.dev.title",
    descKey: "pillar.dev.desc",
    module: "solutions",
    to: "/$locale/solutions",
  },
];

function getIcon(name: string): LucideIcon {
  const icons = LucideIcons as unknown as Record<string, LucideIcon>;
  return icons[name] ?? LucideIcons.Boxes;
}

function Home() {
  const { tr } = useI18n();
  const { locale } = Route.useParams();
  const { products, solutions, solutionSlugs, posts, modules } = Route.useLoaderData();

  const visiblePillars = pillarDefs
    .filter((p) => modules[p.module])
    .map((p) => ({
      icon: p.icon,
      t: tr(p.titleKey),
      d: tr(p.descKey),
      to: p.to,
      search: p.search,
    }));

  const visibleIndustries = modules.solutions
    ? industries.filter((ind) => solutionSlugs.has(ind.k.replace("ind.", "")) && !solutions.some((s: CmsSolution) => ind.k === `ind.${s.slug}`))
    : [];

  const heroPrimary =
    modules.contact
      ? { to: "/$locale/inquiry" as const, label: tr("nav.getQuote"), params: { locale } }
      : modules.products
        ? { to: "/$locale/products" as const, label: tr("hero.cta1"), params: { locale } }
        : modules.solutions
          ? { to: "/$locale/solutions" as const, label: tr("home.viewAll.solutions"), params: { locale } }
          : null;

  const pillarGridClass =
    visiblePillars.length >= 4
      ? "lg:grid-cols-4"
      : visiblePillars.length === 3
        ? "lg:grid-cols-3"
        : visiblePillars.length === 2
          ? "lg:grid-cols-2"
          : "lg:grid-cols-1";

  const whyItems = [
    {
      image: "/images/card-printing.webp",
      t: locale === "zh" ? "智能卡印刷与层压" : "Card Printing & Lamination",
      d: locale === "zh" ? "根据卡面设计选择材料和表面工艺。先打样确认颜色、厚度和读卡性能，再批量生产。" : "Choose the material and finish for your artwork. Check the sample for color, thickness and reader compatibility before the production run.",
    },
    {
      image: "/images/rfid-production.webp",
      t: locale === "zh" ? "NFC 标签生产" : "NFC Label Production",
      d: locale === "zh" ? "根据粘贴表面和包装尺寸选择天线、面材和背胶。使用自动贴标机时，还需确认卷向和标签间距。" : "Match the antenna, face material and adhesive to your packaging. For automatic labeling, specify the roll direction and label spacing.",
    },
    {
      image: "/images/quality-testing.webp",
      t: locale === "zh" ? "编码与质量检测" : "Encoding & Quality Checks",
      d: locale === "zh" ? "按项目要求核对写入数据和读取结果。需要追溯时，可提供芯片 UID 与产品序列号的对应文件。" : "Check encoded data and read performance against your specifications. For traceability, request a file matching each chip UID to its product serial number.",
    },
  ];

  const processSteps = locale === "zh"
    ? [
        { step: "01", t: "提交项目要求", d: "告诉我们产品类型、尺寸、数量、使用场景，以及印刷和编码需求。" },
        { step: "02", t: "确认规格与样品", d: "共同确认芯片、材料、天线结构、设计文件及需要的测试。" },
        { step: "03", t: "生产、编码与交付", d: "按确认的规格生产并检测；如需个人化编码，可同步安排数据交付。" },
      ]
    : [
        { step: "01", t: "Share Your Requirements", d: "Tell us the product type, dimensions, quantity, application, artwork and encoding needs." },
        { step: "02", t: "Confirm Specs & Samples", d: "Review chip selection, materials, antenna construction, artwork and required tests." },
        { step: "03", t: "Produce, Encode & Deliver", d: "Manufacture and inspect to the agreed specification, with personalization and data export when requested." },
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
                {locale === "zh" ? "从印刷打样到批量编码，我们为门禁、票务和产品防伪项目定制智能卡与 NFC 标签，并提供安全发行和在线验真方案。" : "Custom printing, secure encoding and NFC verification for access cards, event tickets and product seals. Test samples with your readers before we start production."}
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

            <figure className="mx-auto w-full max-w-[680px] overflow-hidden rounded-2xl bg-background shadow-lg ring-1 ring-border">
              <img
                src="/images/hero-products.webp"
                alt={locale === "zh" ? "智能卡、腕带、钥匙扣及卷装 NFC 标签" : "Smart cards, wristband, key fob and NFC label roll"}
                width={1515}
                height={289}
                fetchPriority="high"
                className="aspect-[16/5] w-full object-cover object-left"
              />
              <div className="grid grid-cols-2 gap-px bg-border">
                {[
                  { src: "/images/ntag424-dna.webp", label: locale === "zh" ? "NFC 背胶标签" : "Adhesive NFC tags" },
                  { src: "/images/tamper-evident.webp", label: locale === "zh" ? "防拆封签" : "Tamper-evident seals" },
                ].map((sample) => (
                  <div key={sample.src} className="bg-white">
                    <img src={sample.src} alt="" width={1400} height={933} decoding="async" className="aspect-[2/1] w-full object-contain" />
                    <p className="px-2 pb-3 text-center text-xs font-medium text-slate-700">{sample.label}</p>
                  </div>
                ))}
              </div>
            </figure>
          </div>
        </div>
      </section>

      {(modules.products || modules.solutions) && (
        <section className="section-main border-y border-border bg-background">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="mb-8 max-w-3xl">
              <p className="section-label">{locale === "zh" ? "制造能力" : "MANUFACTURING CAPABILITIES"}</p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">
                {locale === "zh" ? "智能卡、标签与安全编码" : "Cards, Labels & Secure Encoding"}
              </h2>
              <p className="mt-3 text-muted-foreground leading-relaxed">
                {locale === "zh" ? "选择适合项目的产品形式、印刷工艺与编码服务。我们根据您的应用需求评估可行方案。" : "Choose a card or label format, then specify the artwork and the data to encode on each unit."}
              </p>
            </div>
            <div className={`grid sm:grid-cols-2 gap-5 ${modules.products && modules.solutions ? "lg:grid-cols-4" : ""}`}>
              {[
                { src: "/images/premium-printed-cards.webp", en: "Custom Smart Cards", zh: "定制智能卡", den: "Printed PVC cards, chip options and bulk production.", dzh: "PVC 卡片印刷、芯片选型与批量制造。", to: "/$locale/products" as const },
                { src: "/images/nfc-rfid-tags.webp", en: "NFC Tags & Inlays", zh: "NFC 标签与 Inlay", den: "Custom antenna formats, adhesive labels and chip selection.", dzh: "定制天线结构、背胶标签及芯片选型。", to: "/$locale/products" as const },
                { src: "/images/nfctec-nfc-security-labels.webp", en: "Tamper-Evident Labels", zh: "防拆安全标签", den: "Custom die-cut shapes and holographic security finishes.", dzh: "定制模切形状与全息安全印刷效果。", to: "/$locale/solutions" as const },
                { src: "/images/secure-encoding.webp", en: "Secure Personalization", zh: "安全个人化编码", den: "NFC issuance, key workflows and authentication integration.", dzh: "NFC 发行、密钥流程与验真系统集成。", to: "/$locale/solutions" as const },
              ].filter((item) => item.to === "/$locale/products" ? modules.products : modules.solutions).map((item) => (
                <Link key={item.src} to={item.to} params={{ locale }} className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card hover:border-primary/40 hover:shadow-md transition-shadow">
                  <div className="aspect-[2/1] overflow-hidden bg-white">
                    <img src={item.src} alt={locale === "zh" ? item.zh : item.en} width={640} height={480} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105" />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-lg font-semibold group-hover:text-primary transition-colors">{locale === "zh" ? item.zh : item.en}</h3>
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{locale === "zh" ? item.dzh : item.den}</p>
                    <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-primary">{locale === "zh" ? "了解更多" : "Explore options"} <ArrowRight size={14} /></span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured products */}
      {modules.products && products.length > 0 && (
        <section className="section-main bg-surface/40 border-y border-border">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <SectionHeader
              eyebrow={tr("nav.products")}
              title={tr("home.featured.products")}
              sub={tr("home.featured.products.sub")}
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
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
                    className="card-equal group overflow-hidden rounded-xl border border-border bg-card p-5 transition-shadow hover:shadow-md"
                  >
                    {p.heroImage ? (
                       <div className="-mx-5 -mt-5 mb-5 aspect-[3/2] overflow-hidden border-b border-border bg-white">
                         <img src={p.heroImage} alt={p.name} width={480} height={360} loading="lazy" decoding="async" className="h-full w-full object-contain motion-safe:transition-transform motion-safe:group-hover:scale-105" />
                       </div>
                     ) : (
                       <div className="w-11 h-11 rounded-lg bg-surface border border-border grid place-items-center mb-4">
                         <Icon size={18} className="text-primary" />
                       </div>
                     )}
                    <h3 className="font-display font-semibold mb-2 group-hover:text-primary transition-colors">
                      {p.name}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed flex-1 line-clamp-3">
                      {p.description}
                    </p>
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
            <p className="mt-5 max-w-md leading-relaxed text-slate-200">
              {locale === "zh" ? "门禁卡需要在现场读卡器上测试，包装标签则要贴在实际产品上验证。我们根据使用环境确定样品测试项目。" : "Test a badge on your access reader or a label on the finished package. We plan sample checks around how your product will be used."}
            </p>
          </div>
          <div className="divide-y divide-white/20">
            {whyItems.map((item) => (
              <article key={item.t} className="grid items-center gap-4 py-5 first:pt-0 last:pb-0 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <img src={item.image} alt="" width={493} height={236} loading="lazy" decoding="async" className="aspect-[2/1] w-full rounded-lg object-cover sm:aspect-[3/2]" />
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
        <section className="section-main bg-surface/40 border-y border-border">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <SectionHeader
              eyebrow={tr("ind.eyebrow")}
              title={tr("home.featured.solutions")}
              sub={tr("home.featured.solutions.sub")}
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
            <div className="grid md:grid-cols-3 gap-5">
              {solutions.map((s: CmsSolution) => (
                <Link
                  key={s.slug}
                  to="/$locale/solutions/$slug"
                  params={{ locale, slug: s.slug }}
                  className="group flex flex-col rounded-xl border border-border bg-card overflow-hidden min-h-[20rem] hover:border-primary/40 transition-colors"
                >
                  <SolutionVisual slug={s.slug} src={s.heroImage} alt={s.name} icon={s.icon} className="h-44" />
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="font-display text-lg font-semibold group-hover:text-primary transition-colors">
                      {s.name}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed flex-1 line-clamp-3">
                      {s.tagline}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm text-primary">
                      {tr("ind.learnMore")} <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All industries */}
      {modules.solutions && visibleIndustries.length > 0 && (
        <section className="py-8 md:py-10">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <h2 className="mb-5 font-display text-xl font-semibold">
              {solutions.length ? (locale === "zh" ? "更多行业应用" : "More Applications") : tr("ind.title")}
            </h2>
            <div className="grid grid-cols-1 min-[380px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {visibleIndustries.map((ind) => {
                const Icon = ind.icon;
                const slug = ind.k.replace("ind.", "");
                return (
                  <Link
                    key={ind.k}
                    to="/$locale/solutions/$slug"
                    params={{ locale, slug }}
                    className="group flex items-center gap-3 rounded-lg bg-surface px-3 py-3 hover:bg-primary/10 hover:text-primary transition-colors"
                  >
                    <div className="shrink-0 grid place-items-center text-primary">
                      <Icon size={18} className="text-primary" />
                    </div>
                    <div className="text-xs sm:text-sm font-medium leading-tight">
                      {tr(`${ind.k}.t` as never)}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Pillars */}
      {visiblePillars.length > 0 && (
        <section className="section-main bg-surface/40 border-y border-border">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <SectionHeader eyebrow={tr("pillar.eyebrow")} title={tr("pillar.title")} />
            <div className={`grid sm:grid-cols-2 gap-5 ${pillarGridClass}`}>
              {visiblePillars.map((p) => {
                const Icon = p.icon;
                return (
                  <Link
                    key={p.t}
                    to={p.to}
                    params={{ locale }}
                    search={p.search}
                    className="group card-equal rounded-xl border border-border bg-card p-7 hover:border-primary/40 transition-colors"
                  >
                    <div className="mb-4 grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                      <Icon size={22} />
                    </div>
                    <h3 className="font-display text-xl font-semibold mb-2">{p.t}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed flex-1">{p.d}</p>
                    <span className="mt-5 inline-flex items-center gap-1 text-sm text-primary">
                      {tr("ind.learnMore")} <ArrowRight size={14} />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Process */}
      <section className="section-tight">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <SectionHeader eyebrow={locale === "zh" ? "合作流程" : "HOW WE WORK"} title={locale === "zh" ? "从需求到交付，流程清晰" : "From Requirements to Delivery"} />
          <ol className="grid md:grid-cols-3">
            {processSteps.map((step) => (
              <li key={step.step} className="relative border-l border-border pl-8 pb-8 last:pb-0 md:border-l-0 md:border-t md:pl-0 md:pr-8 md:pt-8 md:pb-0">
                <span className="absolute top-0 left-0 grid size-9 -translate-x-1/2 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground ring-4 ring-background md:translate-x-0 md:-translate-y-1/2">{step.step}</span>
                <h3 className="font-display text-lg font-semibold">{step.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Dev tools */}
      {modules.platform && (
        <section className="section-tight bg-surface/40 border-y border-border">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <SectionHeader
              eyebrow={tr("tools.eyebrow")}
              title={tr("tools.title")}
              action={
                <Link
                  to="/$locale/platform"
                  params={{ locale }}
                  className="inline-flex items-center gap-1 text-sm text-primary hover:gap-2 transition-all shrink-0"
                >
                  {tr("tools.open")} <ArrowRight size={14} />
                </Link>
              }
            />
            <div className="grid sm:grid-cols-2 gap-4">
              {devTools.map((tool) => (
                <Link
                  key={tool.k}
                  to="/$locale/tools/$slug"
                  params={{ locale, slug: tool.slug }}
                  className="card-glow rounded-xl border border-border bg-card-gradient p-5 min-h-[8.5rem] group"
                >
                  <h3 className="font-display text-sm font-semibold group-hover:text-primary transition-colors">
                    {tr(tool.k)}
                  </h3>
                  <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{tr(tool.d)}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Blog insights */}
      {modules.blog && posts.length > 0 && (
        <section className="section-main">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <SectionHeader
              eyebrow={tr("nav.blog")}
              title={tr("home.insights")}
              sub={tr("home.insights.sub")}
              action={
                <Link
                  to="/$locale/blog"
                  params={{ locale }}
                  className="inline-flex items-center gap-1 text-sm text-primary hover:gap-2 transition-all shrink-0"
                >
                  {tr("home.viewAll.blog")} <ArrowRight size={14} />
                </Link>
              }
            />
            <div className="grid md:grid-cols-3 gap-5">
              {posts.map((p: ReturnType<typeof toBlogPost>) => (
                <Link
                  key={p.slug}
                  to="/$locale/blog/$slug"
                  params={{ locale, slug: p.slug }}
                  className="card-glow card-equal rounded-2xl border border-border bg-card-gradient p-6 group"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className="rounded-full bg-primary/10 border border-primary/20 px-2 py-0.5 text-[10px] text-primary">
                      {p.cat}
                    </span>
                    <span className="text-xs text-muted-foreground">{p.date}</span>
                  </div>
                  <h3 className="font-display font-semibold mb-2 group-hover:text-primary transition-colors line-clamp-2">
                    {p.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed flex-1 line-clamp-3">
                    {p.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Buyer FAQ: visible answers match structured data and preserve existing pages. */}
      <section className="section-main border-t border-border">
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
