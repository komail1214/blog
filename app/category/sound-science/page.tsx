import PostList from "@/components/PostList";
import { metadataFor, posts } from "@/lib/site";
export const metadata = metadataFor("category:sound-science");
export default function Page() {
  return (
    <PostList
      title="Sound Science"
      lead="How cleaning sounds work, and whether they are safe."
      crumbs={'<a href="/">Home</a> &rsaquo; <a href="/blog/">Blog</a> &rsaquo; Sound Science'}
      activeCat="sound-science"
      list={posts.filter((p) => p.catSlug === "sound-science")}
    />
  );
}
