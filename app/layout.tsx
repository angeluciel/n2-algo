import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeRegistry } from "@/app/components/ThemeRegistry";
import { TelemetryBootstrap } from "@/app/components/TelemetryBootstrap";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "String Search Explorer",
  description: "Explorador interativo de algoritmos de busca em strings com observabilidade OpenTelemetry",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <ThemeRegistry>
          <TelemetryBootstrap />
          {children}
        </ThemeRegistry>
      </body>
    </html>
  );
}
