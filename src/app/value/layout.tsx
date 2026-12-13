import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "What's my Japanese maple worth? · Acer Collector",
  description: "Free rough price guide for Japanese maples by cultivar, height and condition.",
};

export default function ValueLayout({ children }: { children: React.ReactNode }) {
  return children;
}
