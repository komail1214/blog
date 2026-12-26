import PageView from "@/components/PageView";
import { pages, metadataFor } from "@/lib/site";
export const metadata = metadataFor("airpods-speaker-cleaner");
export default function Page() {
  return <PageView html={pages["airpods-speaker-cleaner"]} seoKey="airpods-speaker-cleaner" script="app" />;
}
