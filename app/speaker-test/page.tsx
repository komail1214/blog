import PageView from "@/components/PageView";
import { pages, metadataFor } from "@/lib/site";
export const metadata = metadataFor("speaker-test");
export default function Page() {
  return <PageView html={pages["speaker-test"]} seoKey="speaker-test" script="speaker-test" />;
}
