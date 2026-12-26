import PostList from "@/components/PostList";
import { metadataFor, posts } from "@/lib/site";
export const metadata = metadataFor("category:water-damage");
export default function Page() {
  return (
    <PostList
      title="Water Damage"
      lead="Wet phones, muffled speakers and drying times."
      crumbs={'<a href="/">Home</a> &rsaquo; <a href="/blog/">Blog</a> &rsaquo; Water Damage'}
      activeCat="water-damage"
      list={posts.filter((p) => p.catSlug === "water-damage")}
    />
  );
}
