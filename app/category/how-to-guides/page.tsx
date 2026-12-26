import PostList from "@/components/PostList";
import { metadataFor, posts } from "@/lib/site";
export const metadata = metadataFor("category:how-to-guides");
export default function Page() {
  return (
    <PostList
      title="How-To Guides"
      lead="Step-by-step help for cleaning and fixing speakers."
      crumbs={'<a href="/">Home</a> &rsaquo; <a href="/blog/">Blog</a> &rsaquo; How-To Guides'}
      activeCat="how-to-guides"
      list={posts.filter((p) => p.catSlug === "how-to-guides")}
    />
  );
}
