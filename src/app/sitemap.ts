import type { MetadataRoute } from "next";
import { LEGAL_PAGES_READY } from "@/lib/legal";
import { SITE_URL } from "@/lib/seo";

/** Só páginas públicas. Termos e privacidade entram quando LEGAL_PAGES_READY = true (antes disso dão 404). */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/comandos`, lastModified, changeFrequency: "weekly", priority: 0.8 },
  ];
  if (LEGAL_PAGES_READY) {
    pages.push(
      { url: `${SITE_URL}/termos`, lastModified, changeFrequency: "yearly", priority: 0.2 },
      { url: `${SITE_URL}/privacidade`, lastModified, changeFrequency: "yearly", priority: 0.2 },
    );
  }
  return pages;
}
