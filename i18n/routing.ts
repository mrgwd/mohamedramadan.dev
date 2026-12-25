import { defineRouting } from "next-intl/routing";
import { createNavigation } from "next-intl/navigation";

export const routing = defineRouting({
  // A list of all locales that are supported
  locales: ["ar", "en"],

  // Used when no locale matches
  defaultLocale: "en",
  // Used to disable locale detection from the Accept-Language header
  localeDetection: false,
  // hreflang tags come from page metadata (lib/seo.tsx); the middleware's Link
  // header would add a conflicting x-default pointing at a redirect
  alternateLinks: false,
});

// Lightweight wrappers around Next.js' navigation APIs
// that will consider the routing configuration
export const { Link, redirect, usePathname, useRouter } =
  createNavigation(routing);
