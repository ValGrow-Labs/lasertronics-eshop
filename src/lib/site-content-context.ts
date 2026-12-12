import { getRouteApi } from "@tanstack/react-router";
import { defaultSiteContent, type SiteContent } from "./site-content";

const rootApi = getRouteApi("__root__");

/** Editable website content, loaded once by the root route. */
export function useSiteContent(): SiteContent {
  const data = rootApi.useLoaderData() as { siteContent?: SiteContent } | undefined;
  return data?.siteContent ?? defaultSiteContent;
}

/** For route head(): pull the content out of the root match. */
export function siteContentFromMatches(matches: { routeId: string; loaderData?: unknown }[]): SiteContent {
  const root = matches.find((m) => m.routeId === "__root__");
  const data = root?.loaderData as { siteContent?: SiteContent } | undefined;
  return data?.siteContent ?? defaultSiteContent;
}
