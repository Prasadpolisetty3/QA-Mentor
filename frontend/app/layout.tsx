import type { Metadata } from "next";
import "./globals.css";
import { LearnerShell } from "@/components/layout/learner-shell";

export const metadata: Metadata = {
  title: { default: "QA Mentor AI", template: "%s | QA Mentor AI" },
  description: "A structured QA Engineering learning programme with individual lessons, practical work and competency-based assessment.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><LearnerShell>{children}</LearnerShell></body>
    </html>
  );
}
