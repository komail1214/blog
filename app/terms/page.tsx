import PageView from "@/components/PageView";
import { pages, metadataFor } from "@/lib/site";
export const metadata = metadataFor("terms");
export default function Page() {
  return <PageView html={pages["terms"]} seoKey="terms" />;
}
