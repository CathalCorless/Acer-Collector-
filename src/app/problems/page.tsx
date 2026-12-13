import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { ProblemChecker } from "./ProblemChecker";

// An optional ?tree=… preselects a tree from the collection.
export default function ProblemsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <ProblemChecker />
    </Suspense>
  );
}
