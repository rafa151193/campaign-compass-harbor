export function adegaHead(page: string, description: string) {
  return {
    meta: [
      { title: `${page} — Adega` },
      { name: "description", content: description },
      { property: "og:title", content: `${page} — Adega` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
