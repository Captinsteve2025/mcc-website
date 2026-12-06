import { notFound, permanentRedirect } from "next/navigation";
import { BlogArchive } from "../../Archive";
import { archiveHref, archiveMetadata, archivePageCount } from "../../content";

type Props = { params: Promise<{ number: string }> };

async function getPage({ params }: Props) {
  const { number } = await params;
  if (number === "1") permanentRedirect(archiveHref());
  const page = Number(number);
  if (String(page) !== number || !Number.isInteger(page) || page < 2 || page > archivePageCount) notFound();
  return page;
}

export async function generateMetadata(props: Props) {
  return archiveMetadata(await getPage(props));
}

export default async function CharterYachtBlogPage(props: Props) {
  return <BlogArchive page={await getPage(props)} />;
}
