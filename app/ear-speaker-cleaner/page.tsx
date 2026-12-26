import PageView from "@/components/PageView";
import { pages, metadataFor } from "@/lib/site";
export const metadata = metadataFor("ear-speaker-cleaner");
export default function Page() {
  return <PageView html={pages["ear-speaker-cleaner"]} seoKey="ear-speaker-cleaner" script="app" />;
}
