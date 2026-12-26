import PageView from "@/components/PageView";
import { pages, metadataFor } from "@/lib/site";
export const metadata = metadataFor("privacy-policy");
export default function Page() {
  return <PageView html={pages["privacy-policy"]} seoKey="privacy-policy" />;
}
