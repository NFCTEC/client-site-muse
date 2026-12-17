import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { fetchDisplayConfig, fetchPosts, mergeLocalPosts, toBlogPost } from "@/lib/cms";
type BlogItem = ReturnType<typeof toBlogPost>;
import { filterByDisplayConfig } from "@/lib/display-config";
import type { Locale } from "@/lib/locale";
import { absLocaleUrl } from "@/lib/locale";
import { hreflangLinks } from "@/lib/seo";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { PageSection } from "@/components/PageSection";
import { CtaBand } from "@/components/CtaBand";

export const Route = createFileRoute("/$locale/blog/")({
  loader: async ({ params }) => {
    const locale = params.locale as Locale;
    const config = await fetchDisplayConfig(locale);
    const moduleConfig = config.modules.blog;
    if (!moduleConfig.enabled) throw notFound();
    const posts = await fetchPosts(locale);
    return { posts: mergeLocalPosts(filterByDisplayConfig(posts, moduleConfig), locale).map(toBlogPost) };
  },
  head: ({ params }) => {
    const locale = params.locale as Locale;
    const zh = locale === "zh";
    const title = zh ? "博客与工程笔记 — NFCTEC" : "Blog & Insights — NFCTEC";
    const description = zh
      ? "EMV、APDU、JavaCard、NTAG 424 DNA、FIDO2、硬件钱包与 NFC 读卡器的工程笔记。"
      : "Engineering notes on EMV, APDU, JavaCard, NTAG 424 DNA, FIDO2, hardware wallets and NFC readers.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: absLocaleUrl(locale, "/blog") },
        { property: "og:type", content: "website" },
      ],
      links: [
        { rel: "canonical", href: absLocaleUrl(locale, "/blog") },
        ...hreflangLinks("/blog"),
      ],
    };
  },
  component: BlogIndex,
});

function BlogIndex() {
  const { tr } = useI18n();
  const { posts } = Route.useLoaderData();
  const { locale } = Route.useParams();

  return (
    <>
      <PageHero eyebrow={tr("nav.blog")} title={tr("blog.title")} subtitle={tr("blog.sub")} />

      <PageSection spacing="main">
        {posts.length === 0 ? (
          <p className="text-muted-foreground">{tr("blog.sub")}</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p: BlogItem) => (
              <Link
                key={p.slug}
                to="/$locale/blog/$slug"
                params={{ locale, slug: p.slug }}
                className="group flex min-w-0 flex-col border-t border-border py-5 transition-colors hover:border-primary"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <span className="text-xs font-semibold tracking-wide text-primary">
                    {p.cat}
                  </span>
                  <span className="text-xs text-muted-foreground">{p.date}</span>
                </div>
                <h2 className="font-display text-xl [overflow-wrap:anywhere] font-semibold mb-3 leading-snug group-hover:text-primary transition-colors">
                  {p.title}
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">{p.excerpt}</p>
                <span className="mt-auto pt-5 inline-flex items-center gap-1 text-sm text-primary group-hover:gap-2 transition-all">
                  {tr("blog.read")} <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        )}
      </PageSection>

      <CtaBand />
    </>
  );
}
