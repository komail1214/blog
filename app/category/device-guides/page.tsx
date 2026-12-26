import PostList from "@/components/PostList";
import { metadataFor, posts } from "@/lib/site";
export const metadata = metadataFor("category:device-guides");
export default function Page() {
  return (
    <PostList
      title="Device Guides"
      lead="Speaker help for laptops, Bluetooth speakers and more."
      crumbs={'<a href="/">Home</a> &rsaquo; <a href="/blog/">Blog</a> &rsaquo; Device Guides'}
      activeCat="device-guides"
      list={posts.filter((p) => p.catSlug === "device-guides")}
    />
  );
}
