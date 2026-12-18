import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { profile } from "@content/profile";
import { site } from "@content/site";
import { SITE_URL } from "@/lib/site";
import { Nav } from "@/components/nav/Nav";
import { Footer } from "@/components/Footer";
import "./globals.css";

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "800"],
  variable: "--font-hanken-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: profile.seo.title,
  description: profile.seo.description,
  openGraph: {
    type: "website",
    url: "/",
    siteName: profile.fullName,
    title: profile.seo.title,
    description: profile.seo.description,
    images: [
      { url: "/about/profile-square.jpg", width: 1080, height: 1080, alt: profile.fullName },
    ],
  },
  twitter: { card: "summary" },
};

export const viewport: Viewport = {
  themeColor: "#0B0F1A", // keep in sync with --bg in globals.css
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${hanken.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <Nav items={site.nav} logo={site.logo} menu={site.menu} />
        {children}
        <Footer copyright={site.footer.copyright} location={profile.location} />
      </body>
    </html>
  );
}
