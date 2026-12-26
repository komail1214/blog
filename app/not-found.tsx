export const metadata = { title: "Page not found — Fix My Speaker" };
export default function NotFound() {
  return (
    <main>
      <article className="article">
        <div className="wrap">
          <p className="breadcrumbs"><a href="/">Home</a> &rsaquo; Page not found</p>
          <h1>Page not found</h1>
          <p>That page does not exist. Try the speaker cleaner, the water eject tool, or one of the guides.</p>
          <div className="tool-cta">
            <p>Run the free cleaning tone right now.</p>
            <a className="btn" href="/#tool">Open the Speaker Cleaner &rarr;</a>
          </div>
          <div className="guide-grid">
            <a className="guide-card" href="/water-eject/"><h3>Water Eject</h3><p>Eject water from any speaker with a 165 Hz cleaning sound.</p><span className="go">Open the tool &rarr;</span></a>
            <a className="guide-card" href="/speaker-test/"><h3>Speaker Test</h3><p>Left, right, stereo, bass and frequency sweep tests.</p><span className="go">Open the tool &rarr;</span></a>
            <a className="guide-card" href="/guides/"><h3>Guides</h3><p>Step-by-step help for wet, dusty and muffled speakers.</p><span className="go">Read the guides &rarr;</span></a>
            <a className="guide-card" href="/blog/"><h3>Blog</h3><p>Speaker care tips, sound science and device guides.</p><span className="go">Read the blog &rarr;</span></a>
          </div>
        </div>
      </article>
    </main>
  );
}
