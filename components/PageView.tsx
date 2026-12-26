import Script from "next/script";
import { jsonLdFor } from "@/lib/site";

export default function PageView({
  html, seoKey, script,
}: {
  html: string; seoKey?: string; script?: "app" | "speaker-test";
}) {
  const ld = seoKey ? jsonLdFor(seoKey) : null;
  return (
    <main>
      {ld && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
        />
      )}
      <div dangerouslySetInnerHTML={{ __html: html }} />
      {script && <Script src={`/${script}.js`} strategy="afterInteractive" />}
    </main>
  );
}
