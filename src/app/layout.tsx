import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { APPLE_ICON, TAB_ICON, TAB_ICON_PNG } from "@/lib/app-icons";
import { cn } from "@/lib/utils";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AvCollect",
  description: "專業級數位資產管理工具，打造極致的收藏與瀏覽體驗。",
  // manifest 的 <link> 由 Next 依 app/manifest.ts 自動產生，不要在這裡手寫路徑
  icons: { icon: [TAB_ICON_PNG, TAB_ICON], apple: APPLE_ICON },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "AvCollect",
  },
};

export const viewport: Viewport = {
  themeColor: "#17171f",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW" className="dark" suppressHydrationWarning>
      <body className={cn(inter.className, "min-h-screen selection:bg-indigo-500/30")}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
