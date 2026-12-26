import PageView from "@/components/PageView";
import { pages, metadataFor } from "@/lib/site";
export const metadata = metadataFor("android-speaker-cleaner");
export default function Page() {
  return <PageView html={pages["android-speaker-cleaner"]} seoKey="android-speaker-cleaner" script="app" />;
}
