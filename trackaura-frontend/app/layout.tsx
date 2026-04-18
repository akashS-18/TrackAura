import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SplashScreen } from "../components/common/SplashScreen";
import { ThemeProvider } from "../components/providers/ThemeProvider";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TrackAura",
  description: "Premium habit tracking and personal consistency dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <SplashScreen />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
