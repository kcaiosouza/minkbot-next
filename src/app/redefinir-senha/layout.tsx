import type { ReactNode } from "react";
import { privatePage } from "@/lib/seo";

export const metadata = privatePage({ title: "Redefinir senha" });

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
