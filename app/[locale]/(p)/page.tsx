import Now from "@/components/layout/now";
import ExternalLink from "@/components/ui/externalLink";
import HeroSection from "@/components/layout/heroSection";
import RecentPosts from "@/components/layout/recentPosts";
import LanguageSwitch from "@/components/ui/languageSwitch";
import {
  GithubLogoIcon,
  ReadCvLogoIcon,
  TwitterLogoIcon,
} from "@phosphor-icons/react/ssr";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { ViewTransition } from "react";
import { SOCIALS } from "@/constants/social";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  getAlternates,
  getOpenGraph,
  JsonLd,
  personJsonLd,
  SITE_URL,
  twitterDefaults,
} from "@/lib/seo";
import { Metadata } from "next";
import { use } from "react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const title = t("common.metadata.default");
  const description = t("home.metadata.description");

  // Title and description are inherited from the layout. The canonical stays
  // here so that 404s and future pages don't inherit the home page's URL.
  return {
    alternates: getAlternates(locale),
    openGraph: { ...getOpenGraph(locale), title, description },
    twitter: { ...twitterDefaults, title, description },
  };
}

export default function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("home");
  const tCommon = useTranslations("common.metadata");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: tCommon("default"),
        description: t("metadata.description"),
        inLanguage: locale,
        publisher: { "@id": personJsonLd["@id"] },
      },
      { ...personJsonLd, description: t("metadata.description") },
    ],
  };
  return (
    <div className="layout space-y-8">
      <JsonLd data={jsonLd} />
      <HeroSection className="relative">
        <HeroSection.BackLink href="/">{""}</HeroSection.BackLink>
        <div className="flex items-center justify-between">
          <HeroSection.Title>
            {t.rich("title", {
              waving: (chunks) => (
                <span className="animate-waving-hand inline-block origin-bottom-right">
                  {chunks}
                </span>
              ),
            })}
          </HeroSection.Title>
          <LanguageSwitch />
        </div>
        <div className="space-y-4">
          <p>
            {t.rich("intro", {
              work: (chunks) => (
                <ViewTransition name="work">
                  <Link prefetch href="/work" className="link">
                    {chunks}
                  </Link>
                </ViewTransition>
              ),
              share: (chunks) => (
                <ViewTransition name="blog">
                  <Link prefetch href="/blog" className="link">
                    {chunks}
                  </Link>
                </ViewTransition>
              ),
            })}
          </p>
          <div className="fill-foreground flex flex-wrap gap-x-8 gap-y-2">
            <ExternalLink
              className="group"
              href="https://drive.google.com/file/d/1k7azHctUOPUasLjwg70TyzHqgGRjTLs8/view?pli=1"
            >
              <ReadCvLogoIcon
                size={20}
                weight="duotone"
                className="group-hover:*:text-primary group-hover:[&>*:last-child]:fill-background *:transition-all [&>*:first-child]:opacity-0 group-hover:[&>*:first-child]:opacity-100"
              />
              {t("resume")}
            </ExternalLink>
            <ExternalLink
              className="group"
              href={`https://www.x.com/${SOCIALS.twitter}`}
            >
              <TwitterLogoIcon
                size={20}
                weight="duotone"
                className="group-hover:*:text-primary *:transition-all [&>*:first-child]:opacity-0 group-hover:[&>*:first-child]:opacity-100"
              />
              <span dir="ltr">{SOCIALS.twitter}</span>
            </ExternalLink>
            <ExternalLink
              className="group"
              href={`https://www.github.com/${SOCIALS.github}`}
            >
              <GithubLogoIcon
                size={20}
                className="group-hover:*:text-primary *:transition-all [&>*:first-child]:opacity-0 group-hover:[&>*:first-child]:opacity-100"
                weight="duotone"
              />
              {SOCIALS.github}
            </ExternalLink>
          </div>
        </div>
      </HeroSection>
      <Now />
      <RecentPosts />
    </div>
  );
}
