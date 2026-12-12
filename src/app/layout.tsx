import type { Metadata, Viewport } from "next";
import {
  Chakra_Petch,
  JetBrains_Mono,
  Noto_Kufi_Arabic,
  Rajdhani,
} from "next/font/google";
import { bootHeadScript } from "@/lib/boot";
import "./globals.css";

const display = Chakra_Petch({
  variable: "--ff-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const body = Rajdhani({
  variable: "--ff-body",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--ff-mono",
  subsets: ["latin"],
  display: "swap",
});

// Decorative Arabic glyphs only, so it is not worth preloading.
const kufi = Noto_Kufi_Arabic({
  variable: "--ff-kufi",
  subsets: ["arabic"],
  weight: ["800", "900"],
  display: "swap",
  preload: false,
});

const title = "Aziz Falah Hassan · Full-Stack Web Developer";
const description =
  "Portfolio of Aziz Falah Hassan, a full-stack web developer from Baghdad building web, mobile and automation products. Node.js, Next.js, Expo, React Native and TypeScript.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.azizfalah.com"),
  title,
  description,
  openGraph: {
    title,
    description,
    url: "https://www.azizfalah.com",
    siteName: "Aziz Falah · AXG",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#05060a",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable} ${kufi.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootHeadScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
