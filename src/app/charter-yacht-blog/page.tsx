import { BlogArchive } from "./Archive";
import { archiveMetadata } from "./content";

export const metadata = archiveMetadata();

export default function CharterYachtBlog() {
  return <BlogArchive page={1} />;
}
