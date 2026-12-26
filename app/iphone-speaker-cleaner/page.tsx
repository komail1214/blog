import PageView from "@/components/PageView";
import { pages, metadataFor } from "@/lib/site";
export const metadata = metadataFor("iphone-speaker-cleaner");
export default function Page() {
  return <PageView html={pages["iphone-speaker-cleaner"]} seoKey="iphone-speaker-cleaner" script="app" />;
}
