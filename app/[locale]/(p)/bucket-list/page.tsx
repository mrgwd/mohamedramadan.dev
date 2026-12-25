import List from "@/components/layout/bucket-list/list";
import HeroSection from "@/components/layout/heroSection";
import { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getAlternates, getOpenGraph, twitterDefaults } from "@/lib/seo";
import { use } from "react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "bucket-list" });

  const title = t("metadata.title");
  const description = t("metadata.description");
  return {
    title,
    description,
    keywords: t.raw("metadata.keywords"),
    alternates: getAlternates(locale, "/bucket-list"),
    openGraph: { ...getOpenGraph(locale, "/bucket-list"), title, description },
    twitter: { ...twitterDefaults, title, description },
  };
}

export default function BucketList({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("bucket-list");
  return (
    <div className="layout space-y-8">
      <HeroSection className="relative">
        <HeroSection.BackLink href="/">{t("backlink")}</HeroSection.BackLink>
        <HeroSection.Title>{t("title")}</HeroSection.Title>
        <p>{t("intro")}</p>
      </HeroSection>
      <List />
    </div>
  );
}
