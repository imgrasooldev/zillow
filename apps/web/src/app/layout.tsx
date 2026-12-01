import type { Metadata } from "next";
import { Nunito_Sans, Poppins } from "next/font/google";

import "@/styles/prototype.css";
import "./globals.css";

const nunito = Nunito_Sans({ variable: "--font-nunito", subsets: ["latin"] });
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: { default: "Basera: homes for sale and rent", template: "%s · Basera" },
  description: "Homes, plots and rentals in the UAE, Saudi Arabia, Pakistan and the USA.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${nunito.variable} ${poppins.variable}`}>
      <body className="v7">{children}</body>
    </html>
  );
}
