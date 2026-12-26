import PageView from "@/components/PageView";
import { pages, metadataFor } from "@/lib/site";
export const metadata = metadataFor("contact");
export default function Page() {
  return <PageView html={pages["contact"]} seoKey="contact" />;
}
