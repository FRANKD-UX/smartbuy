import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource/montserrat/latin-700.css";
import "@fontsource/montserrat/latin-800-italic.css";
import "@fontsource/montserrat/latin-900-italic.css";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ShopProvider } from "@/components/shop-provider";

export const metadata: Metadata = {
  title: { default: "SmartBuy Electronics & Furniture", template: "%s | SmartBuy" },
  description: "Browse historical SmartBuy promotions for furniture, electronics, appliances and more, and prepare a sales enquiry.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en-ZA"><body>
    <ShopProvider>
      <a href="#main" className="skip-link">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
    </ShopProvider>
  </body></html>;
}
