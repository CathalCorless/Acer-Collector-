import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Japanese maple problem checker · Acer Collector",
  description: "Brown leaf edges, black new leaves, sticky shoots? Tick what you see and get the likely cause and what to do.",
};

export default function ProblemsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
