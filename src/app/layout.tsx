import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Grafix Institute, Guna · College ERP",
  description:
    "Grafix Institute, Guna — computer education since 2006 (BCA, PGDCA, DCA), affiliated to MCU Bhopal. Student, faculty and director portal with admissions, attendance, fees, examinations and notices.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-page text-ink">
        {children}
      </body>
    </html>
  );
}
