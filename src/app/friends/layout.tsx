import type { Metadata } from "next";

export const metadata: Metadata = { title: "Friends · Acer Collector" };

export default function FriendsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
