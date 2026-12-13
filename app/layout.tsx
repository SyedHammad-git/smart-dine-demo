import type { Metadata } from "next";

import "@fontsource/playfair-display/400.css";
import "@fontsource/playfair-display/500.css";
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/montserrat/400.css";
import "@fontsource/montserrat/500.css";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "./globals.css";

import StoreProvider from "@/store/StoreProvider";
import { AuthUserProvider } from "@/components/auth/AuthUserProvider";

export const metadata: Metadata = {
  title: "Smart Dine — Dining, Refined",
  description:
    "A refined digital dining and restaurant management platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <AuthUserProvider>
          <StoreProvider>
            {children}
          </StoreProvider>
        </AuthUserProvider>
      </body>
    </html>
  );
}