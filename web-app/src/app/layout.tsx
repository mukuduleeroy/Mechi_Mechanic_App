import type { Metadata } from "next";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: { default: "Mechi | Automotive assistance", template: "%s | Mechi" },
  description:
    "Manage your vehicles and discover how Mechi connects drivers and automotive professionals.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
