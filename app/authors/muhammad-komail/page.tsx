import PageView from "@/components/PageView";
import { authorHtml } from "@/lib/site";
export const metadata = {
  title: "Muhammad Komail — Author at Fix My Speaker",
  description: "SEO specialist and founder of CleanSonicz. Muhammad builds and tests the speaker-cleaning tones and writes the guides from hands-on testing.",
  alternates: { canonical: "https://cleansonicz.com/authors/muhammad-komail/" },
};
export default function Page() { return <PageView html={authorHtml} />; }
