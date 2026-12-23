import type { Metadata } from "next";
import { redirect } from "next/navigation";

// the exported file is only a redirect stub, so keep it out of search results
export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function PdfResumePreviewLayout({ children }: { children: React.ReactNode }) {
  // Only allow access in development mode
  if (process.env.NODE_ENV !== "development") redirect("/");

  return <>{children}</>;
}
