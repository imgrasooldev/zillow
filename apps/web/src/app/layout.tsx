import type { Metadata } from "next";
import { Mulish } from "next/font/google";

import "@/styles/prototype.css";
import "./globals.css";

const mulish = Mulish({
  variable: "--font-mulish",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: {
    default: "Basera: homes for sale and rent",
    template: "%s · Basera",
  },
  description:
    "Homes, plots and rentals in the UAE, Saudi Arabia, Pakistan and the USA.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${mulish.variable} v1`}>
      <body>{children}</body>
    </html>
  );
}
