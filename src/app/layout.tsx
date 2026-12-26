import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ES Graphics Institute · College ERP",
  description:
    "ES Graphics Institute — design, animation and digital media campus. Student, faculty and Principal portal with admissions, attendance, fees, examinations and notices.",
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
