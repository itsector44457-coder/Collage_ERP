import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "College ERP",
  description:
    "College ERP — students, faculty, courses, attendance, exams, and fees in one place.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-zinc-900 dark:bg-black dark:text-zinc-100">
        {children}
      </body>
    </html>
  );
}
