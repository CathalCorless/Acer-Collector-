import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { Compare } from "./Compare";

// The friend's id comes from ?u=… so one static page serves every comparison.
export default function ComparePage() {
  return (
    <Suspense fallback={<Loading />}>
      <Compare />
    </Suspense>
  );
}
