import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://brokerhub.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/pricing", "/features", "/terms", "/privacy", "/security"],
        disallow: ["/dashboard/", "/settings/", "/api/", "/super-admin/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
