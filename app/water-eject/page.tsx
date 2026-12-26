import PageView from "@/components/PageView";
import { pages, metadataFor } from "@/lib/site";
export const metadata = metadataFor("water-eject");
export default function Page() {
  return <PageView html={pages["water-eject"]} seoKey="water-eject" script="app" />;
}
