import { redirectToGuide } from "../redirect-to-guide";

export default function DestinationAlias({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return redirectToGuide("/st-vincent-the-grenadines", searchParams);
}
