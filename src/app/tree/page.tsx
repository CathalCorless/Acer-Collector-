import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { TreeDetail } from "./TreeDetail";

// The tree id comes from ?id=… so this one static page serves every tree.
export default function TreePage() {
  return (
    <Suspense fallback={<Loading />}>
      <TreeDetail />
    </Suspense>
  );
}
