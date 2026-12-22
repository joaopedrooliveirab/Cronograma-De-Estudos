import type { Metadata } from "next";
import { DM_Sans, Lora } from "next/font/google";
import { AppShell } from "@/components/layout/AppShell";
import { AppDataProvider } from "@/context/AppDataContext";
import { PomodoroProvider } from "@/context/PomodoroContext";
import "./globals.css";

const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
const lora = Lora({ variable: "--font-lora", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Cronograma Orgânico",
  description: "Planejamento, organização e monitoramento do desempenho nos estudos.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${dmSans.variable} ${lora.variable} antialiased`}>
      <body>
        <AppDataProvider>
          <PomodoroProvider>
            <AppShell>{children}</AppShell>
          </PomodoroProvider>
        </AppDataProvider>
      </body>
    </html>
  );
}
