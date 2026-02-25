import type { ReactNode } from "react";
import { DocsLayoutClient } from "../components/docs";

export const metadata = {
  title: "Docs | El Ripley",
  description:
    "El Ripley documentation — manage your Fanpage and respond to customers with AI.",
};

export default function DocsRootLayout({ children }: { children: ReactNode }) {
  return <DocsLayoutClient>{children}</DocsLayoutClient>;
}
