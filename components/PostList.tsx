import { categories, posts, type Post } from "@/lib/site";

export default function PostList({
  title, lead, crumbs, activeCat, list,
}: {
  title: string; lead?: string; crumbs: string; activeCat?: string; list: Post[];
}) {
  return (
    <main>
      <section className="section">
        <div className="wrap">
          <p className="breadcrumbs" dangerouslySetInnerHTML={{ __html: crumbs }} />
          <p className="kicker">{activeCat ? "Blog category" : "Speaker care tips"}</p>
          <h1 className="blog-title">{title}</h1>
          {lead && <p className="section-lead">{lead}</p>}
          <div className="cat-chips">
            <a className={`cat-chip${!activeCat ? " active" : ""}`} href="/blog/">All articles</a>
            {categories.map((c) => (
              <a key={c.slug} className={`cat-chip${activeCat === c.slug ? " active" : ""}`} href={`/category/${c.slug}/`}>
                {c.name}
              </a>
            ))}
          </div>
          {list.length ? (
            <div className="post-list">
              {list.map((p) => (
                <article className="post-card" key={p.slug}>
                  <h2><a href={`/${p.slug}/`}>{p.title}</a></h2>
                  <p className="post-meta">{p.date} &middot; <span className="post-cat">{p.category}</span></p>
                  <p>{p.excerpt}</p>
                  <a className="post-more" href={`/${p.slug}/`}>Read more &rarr;</a>
                </article>
              ))}
            </div>
          ) : (
            <>
              <p className="blog-empty">No articles here yet — check back soon, or run the free cleaning tone meanwhile.</p>
              <div className="tool-cta">
                <p>Speaker sounding muffled? Run the free cleaning tone.</p>
                <a className="btn" href="/#tool">Open the Speaker Cleaner &rarr;</a>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
