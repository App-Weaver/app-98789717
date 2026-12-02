import type { Metadata } from "next";
import { Josefin_Sans, Poiret_One } from "next/font/google";
import "./globals.css";

const poiret = Poiret_One({
  variable: "--font-poiret",
  weight: "400",
  subsets: ["latin"],
});

const josefin = Josefin_Sans({
  variable: "--font-josefin",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Chirp",
  description: "A social feed of messages from all users",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poiret.variable} ${josefin.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <footer className="mt-auto px-4 py-6">
          <div className="deco-rule mx-auto max-w-2xl text-xs tracking-[0.4em]">◆ CHIRP ◆</div>
        </footer>
      </body>
    </html>
  );
}
