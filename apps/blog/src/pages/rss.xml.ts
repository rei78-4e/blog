import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { blogPath } from "../utils/paths";

export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error("Astro site must be configured to generate RSS");

  const posts = (await getCollection("blog"))
    .filter((post) => post.data.published !== false)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

  // Keep the channel link scoped to the blog base: https://rei78.cc/blog/
  const blogUrl = new URL(blogPath("/"), site);

  return rss({
    title: "Compute on Snails",
    description: "Compute on Snails",
    site: blogUrl,
    customData: `<language>ja</language>`,
    items: posts.map((post) => {
      const slug = post.id.split("/")[0];
      return {
        title: post.data.title,
        description: post.data.description,
        pubDate: post.data.date,
        link: new URL(blogPath(`/${slug}/`), site).href,
      };
    }),
  });
};
