import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://cleansonicz.com"),
  title: "Fix My Speaker — Speaker Cleaner Sound to Eject Water & Dust",
  description:
    "Fix my speaker free online: play the best speaker cleaner sounds to eject water and dust from your phone speaker. 165 Hz water eject and dust sweep. No app needed.",
  other: { "theme-color": "#0a1628" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const year = new Date().getFullYear();
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="header-inner">
            <a className="logo" href="/">
              <span className="logo-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="#04121f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 5 6 9H2v6h4l5 4V5z" fill="#04121f" stroke="none" />
                  <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                  <path d="M18.5 5.5a9 9 0 0 1 0 13" />
                </svg>
              </span>
              <span>FixMy<b>Speaker</b></span>
            </a>
            <nav className="main-nav" aria-label="Main navigation">
          <a href="/water-eject/">Water Eject</a>
          <a href="/speaker-test/">Speaker Test</a>
          <a href="/iphone-speaker-cleaner/">iPhone</a>
          <a href="/android-speaker-cleaner/">Android</a>
          <a href="/airpods-speaker-cleaner/">AirPods</a>
          <a href="/speaker-dust-cleaner/">Dust</a>
          <a href="/guides/">Guides</a>
          <a href="/blog/">Blog</a>
              <a href="/#tool" className="nav-cta">Clean Now</a>
            </nav>
          </div>
        </header>
        {children}
        <footer className="site-footer">
          <div className="wrap">
            <div className="footer-grid">
              <div>
                <h4>Fix My Speaker</h4>
                <p>Free browser tools that clean and test phone, tablet, laptop and earbud speakers with tuned sound. No app, no sign-up, no data collected.</p>
              </div>
              <div>
                <h4>Tools</h4>
                <ul>
                  <li><a href="/water-eject/">Water Eject</a></li>
                  <li><a href="/speaker-test/">Speaker Test</a></li>
                  <li><a href="/iphone-speaker-cleaner/">iPhone Speaker Cleaner</a></li>
                  <li><a href="/android-speaker-cleaner/">Android Speaker Cleaner</a></li>
                  <li><a href="/airpods-speaker-cleaner/">AirPods Speaker Cleaner</a></li>
                  <li><a href="/speaker-dust-cleaner/">Speaker Dust Cleaner</a></li>
                  <li><a href="/ear-speaker-cleaner/">Ear Speaker Cleaner</a></li>
                </ul>
              </div>
              <div>
                <h4>Guides</h4>
                <ul>
                  <li><a href="/guides/">All Guides</a></li>
                  <li><a href="/guides/apple-watch-water-eject/">Apple Watch Water Eject</a></li>
                  <li><a href="/guides/water-eject-shortcut/">Water Eject Shortcut</a></li>
                  <li><a href="/blog/">Blog</a></li>
                </ul>
              </div>
              <div>
                <h4>Blog Categories</h4>
                <ul>
                  <li><a href="/category/how-to-guides/">How-To Guides</a></li>
                  <li><a href="/category/sound-science/">Sound Science</a></li>
                  <li><a href="/category/water-damage/">Water Damage</a></li>
                  <li><a href="/category/dust-cleaning/">Dust &amp; Cleaning</a></li>
                  <li><a href="/category/device-guides/">Device Guides</a></li>
                </ul>
              </div>
              <div>
                <h4>Company</h4>
                <ul>
                  <li><a href="/about/">About</a></li>
                  <li><a href="/contact/">Contact</a></li>
                  <li><a href="/privacy-policy/">Privacy Policy</a></li>
                  <li><a href="/terms/">Terms of Use</a></li>
                </ul>
              </div>
            </div>
            <div className="footer-bottom">
              <span>&copy; {year} Fix My Speaker. Free tools, use at your own risk.</span>
              <span>Sound cannot repair physical damage. When in doubt, see a professional.</span>
            </div>
          </div>
        </footer>
        <Script src="/site.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
