import { posts, SITE } from "@/lib/site";
const post = posts.find((x) => x.slug === "how-to-remove-dust-from-iphone-speaker")!;
export const metadata = {
  title: post.title,
  description: post.excerpt,
  alternates: { canonical: `${SITE}/${post.slug}/` },
  openGraph: {
    type: "article" as const, siteName: "Fix My Speaker", title: post.title,
    description: post.excerpt, url: `${SITE}/${post.slug}/`,
    images: [SITE + post.featured], publishedTime: post.iso,
    authors: ["Muhammad Komail"],
  },
  twitter: { card: "summary_large_image" as const, title: post.title, description: post.excerpt },
};
export default function Page() {
  const ld = {
    "@context": "https://schema.org", "@type": "Article",
    headline: post.title, description: post.excerpt,
    image: SITE + post.featured, datePublished: post.iso,
    author: { "@type": "Person", name: "Muhammad Komail", url: SITE + "/authors/muhammad-komail/" },
    mainEntityOfPage: `${SITE}/${post.slug}/`,
  };
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <article className="article">
        <div className="wrap">
          <p className="breadcrumbs">
            <a href="/">Home</a> &rsaquo; <a href="/blog/">Blog</a> &rsaquo; 
            <a href={`/category/${post.catSlug}/`}>{post.category}</a> &rsaquo; {post.title}
          </p>
          <h1>{post.title}</h1>
          <p className="byline">
            By <a href="/authors/muhammad-komail/">Muhammad Komail</a> &middot; {post.date} &middot; 
            <a href={`/category/${post.catSlug}/`}>{post.category}</a>
          </p>
          <img className="post-hero-img" src={post.featured} alt={post.title} />
          <div dangerouslySetInnerHTML={{ __html: post.html }} />
          <div className="author-box">
            <div className="author-avatar" aria-hidden="true">MK</div>
            <div>
              <p className="author-name">Written by <a href="/authors/muhammad-komail/">Muhammad Komail</a></p>
              <p className="author-bio">SEO specialist and founder of CleanSonicz. Muhammad builds and tests the speaker-cleaning tones on this site and writes the guides from hands-on testing, so every method here is checked on real phones before it is published.</p>
            </div>
          </div>
          <div className="tool-cta">
            <p>Speaker sounding muffled? Run the free cleaning tone.</p>
            <a className="btn" href="/#tool">Open the Speaker Cleaner &rarr;</a>
          </div>
        </div>
      </article>
    </main>
  );
}
