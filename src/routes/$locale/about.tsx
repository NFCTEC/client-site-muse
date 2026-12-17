import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { Target, Heart, Download } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { PageSection } from "@/components/PageSection";
import { CtaBand } from "@/components/CtaBand";
import { absLocaleUrl, type Locale } from "@/lib/locale";
import { hreflangLinks } from "@/lib/seo";

export const Route = createFileRoute("/$locale/about")({
  head: ({ params }) => {
    const locale = params.locale as Locale;
    const url = absLocaleUrl(locale, "/about");
    const zh = locale === "zh";
    const title = zh ? "关于我们 — NFCTEC" : "About — NFCTEC";
    const description = zh
      ? "NFCTEC 核心团队拥有 20 余年 NFC、智能卡与安全技术行业经验，提供定制制造、芯片选型、安全个人化及项目集成服务。"
      : "Backed by 20+ years of NFC, smart-card and security technology experience, NFCTEC supports custom manufacturing, chip selection, secure personalization and integration.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:type", content: "website" },
      ],
      links: [{ rel: "canonical", href: url }, ...hreflangLinks("/about")],
    };
  },
  component: About,
});

const stats = [
  "about.stats.founded",
  "about.stats.projects",
  "about.stats.countries",
  "about.stats.team",
];

function About() {
  const { tr } = useI18n();
  const zh = Route.useParams().locale === "zh";

  return (
    <>
      <PageHero
        eyebrow={tr("about.eyebrow")}
        title={tr("about.title")}
        subtitle={tr("about.intro")}
        meta={
          <div className="mt-6">
            <a
              href="/NFCTEC-Company-Profile.pdf"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              <Download size={14} /> {tr("about.profile")}
            </a>
          </div>
        }
      />

      <PageSection spacing="band">
        <h2 className="font-display text-3xl font-semibold tracking-tight">
          {zh ? "智能卡与 NFC 标签生产" : "Smart Card & NFC Label Manufacturing"}
        </h2>
        <div className="mt-7 grid gap-6 md:grid-cols-3">
          {[
            { src: "/images/card-lamination.webp", title: zh ? "卡片层压" : "Card Lamination", detail: zh ? "将印刷层、芯片天线层和保护膜压合成卡。" : "Printed sheets, antenna inlays and protective overlays are bonded into a single card body." },
            { src: "/images/finished-cards.webp", title: zh ? "成品确认" : "Sample Review", detail: zh ? "在量产前，用成品样卡确认印刷效果和读卡器兼容性。" : "Review the print finish and test a finished sample with your reader before volume production." },
            { src: "/images/packaging-process.webp", title: zh ? "包装与交付" : "Packing & Dispatch", detail: zh ? "如需按批次分装或使用指定箱唛，请在确认订单时提供要求。" : "Include batch sizes, packing instructions and carton markings when you confirm your order." },
            { src: "/images/rfid-production.webp", title: zh ? "卷装标签" : "Roll Labels", detail: zh ? "打样前请提供包装尺寸、粘贴位置和表面材质，便于选择天线与背胶。" : "Share the package dimensions, placement and surface material so we can select the antenna and adhesive for your samples." },
            { src: "/images/secure-encoding.webp", title: zh ? "批量编码" : "Batch Encoding", detail: zh ? "确认每枚标签写入相同网址还是独立链接，以及是否需要关联产品序列号。" : "Specify a shared URL or a unique link per tag, and whether each tag should be matched to a product serial number." },
            { src: "/images/quality-testing.webp", title: zh ? "贴标后验证" : "Testing on Packaging", detail: zh ? "在实际包装上试贴样品，用目标手机或读卡器验证读取距离与跳转结果。" : "Apply samples to the final packaging and check read distance and link behavior with the intended phones or readers." },
          ].map((item) => (
            <figure key={item.src}>
              <img src={item.src} alt="" width={500} height={250} loading="lazy" decoding="async" className="aspect-[2/1] w-full rounded-xl object-cover" />
              <figcaption className="mt-4">
                <h3 className="font-display text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </PageSection>

      <PageSection tone="muted" spacing="main">
        <div className="grid md:grid-cols-2 gap-5">
          {[
            { icon: Target, t: tr("about.mission.t"), d: tr("about.mission.d") },
            { icon: Heart, t: tr("about.values.t"), d: tr("about.values.d") },
          ].map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.t} className="rounded-xl bg-card border border-border p-8 lg:p-10">
                <Icon size={22} className="text-primary mb-6" />
                <h3 className="font-display text-2xl mb-3">{b.t}</h3>
                <p className="text-muted-foreground leading-relaxed">{b.d}</p>
              </div>
            );
          })}
        </div>
      </PageSection>

      <PageSection spacing="band">
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {stats.map((key) => (
            <div key={key} className="text-center lg:text-left lg:pl-6 lg:border-l lg:border-border first:lg:pl-0 first:lg:border-l-0">
              <dd className="font-display text-lg lg:text-xl tracking-tight text-foreground">{tr(key)}</dd>
            </div>
          ))}
        </dl>
      </PageSection>

      <CtaBand />
    </>
  );
}
