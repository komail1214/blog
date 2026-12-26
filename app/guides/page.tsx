import PageView from "@/components/PageView";
import { pages, metadataFor } from "@/lib/site";
export const metadata = metadataFor("guides");
export default function Page() {
  return <PageView html={pages["guides"]} seoKey="guides" />;
}
