import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "RAJA RICE — Beras Istimewa C4 Raja Delanggu",
    template: "%s | RAJA RICE",
  },
  description:
    "Toko online resmi pemesanan beras C4 Raja Delanggu. Tersedia kemasan praktis 2,5 kg dan 5 kg untuk pembelian eceran maupun grosir.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${playfairDisplay.variable}`}
    >
      <body className="min-h-screen font-sans text-stone-800 antialiased">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
