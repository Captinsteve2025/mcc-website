import { redirectToGuide } from "../redirect-to-guide";

export default function DestinationAlias({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return redirectToGuide("/st-martin-aguilla-st-barths", searchParams);
}
