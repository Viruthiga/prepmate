import { createFileRoute } from "@tanstack/react-router";
import { QueryState } from "@/components/common/QueryState";
import { ResumeBuilder } from "@/components/resume/ResumeBuilder";
import { useResume } from "@/hooks/useApi";
import { pageHead } from "@/lib/pageHead";

export const Route = createFileRoute("/_workspace/resume")({
  head: () =>
    pageHead(
      "Resume builder",
      "Build a placement resume with a live preview and download it as a PDF.",
    ),
  component: ResumePage,
});

function ResumePage() {
  const resume = useResume();
  return <QueryState query={resume}>{(saved) => <ResumeBuilder initial={saved} />}</QueryState>;
}
