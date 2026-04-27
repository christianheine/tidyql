import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TidyQL — Local SQL Formatter",
  description:
    "Format SQL right in your browser. Settings are stored locally — nothing is sent to a server.",
};

// Runs before paint to apply the persisted theme and avoid a flash of the wrong palette.
const themeBootstrap = `(function(){try{var t=JSON.parse(localStorage.getItem('tidyql:theme')||'null');var v=t&&t.state&&t.state.theme;if(v!=='light'&&v!=='dark')v='dark';if(v==='dark')document.documentElement.classList.add('dark');document.documentElement.style.colorScheme=v;}catch(e){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
