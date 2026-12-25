import { ImageResponse } from "next/og";
import { getMdxSource } from "@/lib/mdx";
import fs from "fs";
import path from "path";

export const size = {
  width: 1200,
  height: 630,
};
const arabicFont = fs.readFileSync(
  path.join(process.cwd(), "public/fonts/TheYearofHandicrafts-Regular.otf"),
);
export const contentType = "image/png";

// A run of Latin words, an Arabic word, or punctuation, plus the space after it
const RTL_SEGMENTS =
  /([A-Za-z0-9](?:[\w.+#-]*\w)?(?:\s+[A-Za-z0-9](?:[\w.+#-]*\w)?)*|[\p{L}\p{M}\p{N}]+|[^\s\p{L}\p{N}]+)(\s*)/gu;

/**
 * next/og has no bidi support: it orders Arabic words left to right and crashes
 * on some lines that mix scripts. So lay RTL text out one segment at a time.
 */
function OgText({
  rtl,
  fontSize,
  children = "",
}: {
  rtl: boolean;
  fontSize: number;
  children?: string;
}) {
  if (!rtl) return <>{children}</>;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row-reverse",
        flexWrap: "wrap",
      }}
    >
      {[...children.matchAll(RTL_SEGMENTS)].map(([, segment, space], index) => (
        <span key={index} style={{ marginLeft: space ? fontSize * 0.25 : 0 }}>
          {segment}
        </span>
      ))}
    </div>
  );
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;
  const post = await getMdxSource(slug, locale);
  const rtl = locale === "ar";

  return new ImageResponse(
    (
      <div
        dir={locale === "ar" ? "rtl" : "ltr"}
        style={{
          backgroundImage:
            "linear-gradient(to top-right, #170927,#170927, #0D021A,#24034A)",
          padding: "0 64px 0 64px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          color: "white",
          width: "100%",
          height: "100%",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "0",
            left: "0",
            width: "200px",
            height: "200px",
            background: "#43184d",
            borderRadius: "100px",
            filter: "blur(100px)",
          }}
        ></div>
        <h1
          style={{
            display: "flex",
            fontSize: 72,
            fontWeight: 700,
            marginTop: "48px",
          }}
        >
          <OgText rtl={rtl} fontSize={72}>
            {post.frontmatter.title}
          </OgText>
        </h1>
        <p
          style={{
            display: "flex",
            fontSize: 40,
            fontWeight: 400,
            color: "#dddddd",
          }}
        >
          <OgText rtl={rtl} fontSize={40}>
            {post.frontmatter.description}
          </OgText>
        </p>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "TheYearofHandicrafts",
          data: arabicFont,
          weight: 400,
          style: "normal",
        },
      ],
    },
  );
}
