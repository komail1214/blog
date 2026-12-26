import content from "./content.json";

export const SITE = "https://cleansonicz.com";
export const pages = content.pages as Record<string, string>;
export const homeHtml = content.home as string;
export const authorsHtml = content.authors as string;
export const authorHtml = content.author as string;
export type Post = {
  slug: string; title: string; date: string; iso: string;
  category: string; catSlug: string; excerpt: string; featured: string; html: string;
};
export const posts = content.posts as Post[];
export const categories = content.categories as { name: string; slug: string; description: string }[];
type SeoEntry = {
  title: string; desc: string; path: string; tool?: string;
  faqs?: [string, string][]; crumbs?: [string, string][];
};
export const seoData = content.seo as unknown as Record<string, SeoEntry>;

export function metadataFor(key: string) {
  const e = seoData[key];
  if (!e) return {};
  const url = SITE + e.path;
  return {
    title: e.title,
    description: e.desc,
    alternates: { canonical: url },
    openGraph: {
      type: "website" as const, siteName: "Fix My Speaker", title: e.title,
      description: e.desc, url, images: [SITE + "/icon-512.png"],
    },
    twitter: { card: "summary" as const, title: e.title, description: e.desc },
  };
}

export function jsonLdFor(key: string) {
  const e = seoData[key];
  if (!e) return null;
  const url = SITE + e.path;
  const graph: Record<string, unknown>[] = [];
  if (e.tool) {
    graph.push({
      "@type": "WebApplication", name: e.tool, url,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any (browser-based)", description: e.desc,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    });
  }
  if (e.faqs?.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: e.faqs.map(([q, a]) => ({
        "@type": "Question", name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    });
  }
  if (e.crumbs?.length) {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: e.crumbs.map(([name, path], i) => ({
        "@type": "ListItem", position: i + 1, name, item: SITE + path,
      })),
    });
  }
  return graph.length ? { "@context": "https://schema.org", "@graph": graph } : null;
}
