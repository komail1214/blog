import PageView from "@/components/PageView";
import { pages, metadataFor } from "@/lib/site";
export const metadata = metadataFor("about");
export default function Page() {
  return <PageView html={pages["about"]} seoKey="about" />;
}
