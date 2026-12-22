import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";

const font = Bricolage_Grotesque({ subsets: ["latin"] });

export const metadata: Metadata = { title: "Larp vs. Ship" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${font.className} min-h-dvh bg-[#e9ece6] bg-[radial-gradient(#14213d22_1px,transparent_1.2px)] bg-[size:7px_7px] font-medium text-[#14213d]`}>
        {children}
      </body>
    </html>
  );
}