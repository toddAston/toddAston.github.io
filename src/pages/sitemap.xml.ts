import type { APIRoute } from "astro";
import { buildSitemapXml, loadAllPostsFromDisk } from "../lib/posts-fs.ts";
import { SITE_META } from "../lib/site.ts";

export const GET: APIRoute = async ({ site }) => {
  const posts = await loadAllPostsFromDisk();
  const baseUrl = site ? site.toString() : SITE_META.siteUrl;
  const xml = buildSitemapXml(posts, baseUrl);
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
};
