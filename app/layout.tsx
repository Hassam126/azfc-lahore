import type { Metadata } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/auth/auth-provider";

const body = Barlow({ variable: "--font-body", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });
const head = Barlow_Condensed({ variable: "--font-head", subsets: ["latin"], weight: ["700", "800", "900"] });

export const metadata: Metadata = {
  title: "AZFC Pizza & Fast Food | Lahore",
  description: "Order fresh pizzas, burgers, sandwiches and deals online from AZFC Lahore. Free home delivery.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${body.variable} ${head.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
