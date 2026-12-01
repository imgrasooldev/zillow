import type { Metadata } from "next";
import { Nunito_Sans, Poppins } from "next/font/google";
import Link from "next/link";

import "./globals.css";
import styles from "./layout.module.css";

const nunito = Nunito_Sans({ variable: "--font-nunito", subsets: ["latin"] });
const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["600", "700"] });

export const metadata: Metadata = {
  title: { default: "Basera: homes for sale and rent", template: "%s · Basera" },
  description: "Homes, plots and rentals in the UAE, Saudi Arabia, Pakistan and the USA.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${nunito.variable} ${poppins.variable}`}>
      <body>
        <header className={styles.header}>
          <div className={`container ${styles.row}`}>
            <Link href="/" className={styles.logo}>
              basera
            </Link>
            <nav className={styles.nav} aria-label="Main">
              <Link href="/?purpose=sale">Buy</Link>
              <Link href="/?purpose=rent">Rent</Link>
              <Link href="/?type=plot">Plots</Link>
            </nav>
          </div>
        </header>
        <main className="container">{children}</main>
        <footer className={styles.footer}>
          <div className="container">Basera · sample data for development</div>
        </footer>
      </body>
    </html>
  );
}
