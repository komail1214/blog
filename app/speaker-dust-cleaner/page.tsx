import PageView from "@/components/PageView";
import { pages, metadataFor } from "@/lib/site";
export const metadata = metadataFor("speaker-dust-cleaner");
export default function Page() {
  return <PageView html={pages["speaker-dust-cleaner"]} seoKey="speaker-dust-cleaner" script="app" />;
}
