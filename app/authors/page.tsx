import PageView from "@/components/PageView";
import { authorsHtml } from "@/lib/site";
export const metadata = {
  title: "Authors — Fix My Speaker",
  description: "Meet the authors behind CleanSonicz speaker cleaning tools and guides.",
  alternates: { canonical: "https://cleansonicz.com/authors/" },
};
export default function Page() { return <PageView html={authorsHtml} />; }
