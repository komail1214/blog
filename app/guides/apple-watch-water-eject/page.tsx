import PageView from "@/components/PageView";
import { pages, metadataFor } from "@/lib/site";
export const metadata = metadataFor("guides/apple-watch-water-eject");
export default function Page() {
  return <PageView html={pages["guides/apple-watch-water-eject"]} seoKey="guides/apple-watch-water-eject" />;
}
