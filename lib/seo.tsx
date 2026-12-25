import type { Metadata } from "next";
import { routing } from "@/i18n/routing";
import { SOCIALS } from "@/constants/social";
import opengraphImage from "@/app/opengraph-image.jpg";

export const SITE_URL = "https://mohamedramadan.dev";
export const AUTHOR_NAME = "Mohamed Ramadan";

const OG_LOCALES: Record<string, string> = {
  en: "en_US",
  ar: "ar_EG",
};

export function absoluteUrl(path: string = "") {
  return new URL(path, SITE_URL).toString();
}

export function localizedPath(locale: string, path: string = "") {
  return `/${locale}${path === "/" ? "" : path}`;
}

/** Canonical + hreflang alternates for a path that exists in every locale. */
export function getAlternates(
  locale: string,
  path: string = "",
): Metadata["alternates"] {
  return {
    canonical: localizedPath(locale, path),
    languages: {
      ...Object.fromEntries(
        routing.locales.map((l) => [l, localizedPath(l, path)]),
      ),
      "x-default": localizedPath(routing.defaultLocale, path),
    },
  };
}

/**
 * Next.js replaces (not merges) nested `openGraph`/`twitter` objects between
 * segments, so every page spreads these shared defaults into its own.
 */
export function getOpenGraph(
  locale: string,
  path: string = "",
): NonNullable<Metadata["openGraph"]> {
  return {
    siteName: AUTHOR_NAME,
    url: localizedPath(locale, path),
    locale: OG_LOCALES[locale] ?? locale,
    alternateLocale: routing.locales
      .filter((l) => l !== locale)
      .map((l) => OG_LOCALES[l] ?? l),
    type: "website",
    images: {
      url: opengraphImage.src,
      width: opengraphImage.width,
      height: opengraphImage.height,
      alt: 'A photo of Mohamed Ramadan with text "Frontend | UI UX"',
    },
  };
}

export const twitterDefaults: NonNullable<Metadata["twitter"]> = {
  card: "summary_large_image",
  creator: SOCIALS.twitter,
  site: SOCIALS.twitter,
};

/** gray-matter turns `2025-10-14` into a Date but leaves `2024-9-15` a string. */
export function toISODate(value: unknown) {
  if (!value) return undefined;
  if (value instanceof Date) return value.toISOString();
  // Treat date-only strings as UTC so the day doesn't shift with server timezone.
  const match = String(value).match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const date = match
    ? new Date(Date.UTC(+match[1], +match[2] - 1, +match[3]))
    : new Date(String(value));
  return isNaN(date.getTime()) ? undefined : date.toISOString();
}

export const personJsonLd = {
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: AUTHOR_NAME,
  url: SITE_URL,
  jobTitle: "Frontend Engineer",
  sameAs: [
    `https://x.com/${SOCIALS.twitter.replace("@", "")}`,
    `https://github.com/${SOCIALS.github}`,
    `https://www.linkedin.com/in/${SOCIALS.linkedin}`,
  ],
};

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
