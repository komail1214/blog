import PageView from "@/components/PageView";
import { pages, metadataFor } from "@/lib/site";
export const metadata = metadataFor("guides/water-eject-shortcut");
export default function Page() {
  return <PageView html={pages["guides/water-eject-shortcut"]} seoKey="guides/water-eject-shortcut" />;
}
