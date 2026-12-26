import PostList from "@/components/PostList";
import { metadataFor, posts } from "@/lib/site";
export const metadata = metadataFor("category:dust-cleaning");
export default function Page() {
  return (
    <PostList
      title="Dust & Cleaning"
      lead="Dust, lint and safe ways to clear a speaker grille."
      crumbs={'<a href="/">Home</a> &rsaquo; <a href="/blog/">Blog</a> &rsaquo; Dust & Cleaning'}
      activeCat="dust-cleaning"
      list={posts.filter((p) => p.catSlug === "dust-cleaning")}
    />
  );
}
