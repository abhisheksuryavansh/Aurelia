const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://aureliabuildyourlife.netlify.app"
).replace(/\/$/, "");

export default function sitemap() {
  const now = new Date();
  return [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
  ];
}
