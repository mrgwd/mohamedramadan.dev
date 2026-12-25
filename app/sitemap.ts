import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getAllMdxFiles } from "@/lib/mdx";
import { absoluteUrl, localizedPath, toISODate } from "@/lib/seo";

const STATIC_PATHS = ["", "/work", "/blog", "/bucket-list"];

function entry(
  path: string,
  locales: readonly string[],
  extra: Partial<MetadataRoute.Sitemap[number]> = {},
): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    locales.map((l) => [l, absoluteUrl(localizedPath(l, path))]),
  );
  return locales.map((locale) => ({
    url: absoluteUrl(localizedPath(locale, path)),
    alternates: { languages },
    ...extra,
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = STATIC_PATHS.flatMap((path) =>
    entry(path, routing.locales, {
      changeFrequency: path === "/blog" ? "weekly" : "monthly",
      priority: path === "" ? 1 : 0.8,
    }),
  );

  // Collect every post slug and the locales it's written in.
  const postsByLocale = await Promise.all(
    routing.locales.map(async (locale) => ({
      locale,
      posts: await getAllMdxFiles(locale),
    })),
  );
  const slugs = new Map<string, { locales: string[]; lastModified?: string }>();
  for (const { locale, posts } of postsByLocale) {
    for (const { slug, frontmatter } of posts) {
      const item = slugs.get(slug) ?? { locales: [] };
      item.locales.push(locale);
      item.lastModified ??= toISODate(
        frontmatter.updatedAt ?? frontmatter.createdAt,
      );
      slugs.set(slug, item);
    }
  }

  const posts = [...slugs].flatMap(([slug, { locales, lastModified }]) =>
    entry(`/blog/${slug}`, locales, {
      lastModified,
      changeFrequency: "yearly",
      priority: 0.7,
    }),
  );

  return [...pages, ...posts];
}
