import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import { HtmlBasePlugin } from "@11ty/eleventy";

export default function (eleventyConfig) {
  // Rewrites root-relative URLs (/css/..., /img/...) when a --pathprefix is
  // set, so the site works at nocellcoverage.github.io/blog/ during testing.
  eleventyConfig.addPlugin(HtmlBasePlugin);

  // Copy static assets straight through to the built site
  eleventyConfig.addPassthroughCopy("src/favicon.ico");
  eleventyConfig.addPassthroughCopy("src/apple-touch-icon.png");
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/img");
  eleventyConfig.addPassthroughCopy("src/fonts");
  eleventyConfig.addPassthroughCopy("src/admin");
  // admin page is plain HTML+JS, not a template
  eleventyConfig.ignores.add("src/admin/**");

  // All markdown files in src/posts/ become posts
  eleventyConfig.addCollection("posts", (collectionApi) =>
    collectionApi.getFilteredByGlob("src/posts/*.md").reverse()
  );

  // Date shown on posts and the index, e.g. 2026-12-03
  eleventyConfig.addFilter("isoDate", (date) => {
    const d = new Date(date);
    return d.toISOString().slice(0, 10);
  });

  // Atom feed at /feed.xml
  eleventyConfig.addPlugin(feedPlugin, {
    type: "atom",
    outputPath: "/feed.xml",
    collection: { name: "posts", limit: 0 },
    metadata: {
      language: "en",
      title: "NOCELLCOVERAGE",
      subtitle: "Blog",
      base: "https://blog.nocellcoverage.xyz/",
      author: { name: "NOCELLCOVERAGE" },
    },
  });

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
  };
}
