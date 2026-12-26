import PostList from "@/components/PostList";
import { metadataFor, posts } from "@/lib/site";
export const metadata = metadataFor("blog");
export default function Page() {
  return (
    <PostList
      title="Blog"
      lead="How-to guides, sound science, water damage help, dust cleaning and device guides for clearer speakers."
      crumbs={'<a href="/">Home</a> &rsaquo; Blog'}
      list={posts}
    />
  );
}
