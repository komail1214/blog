import PageView from "@/components/PageView";
import { homeHtml, metadataFor } from "@/lib/site";
export const metadata = metadataFor("home");
export default function Page() {
  return <PageView html={homeHtml} seoKey="home" script="app" />;
}
