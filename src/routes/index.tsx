import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/home/HomePage";
import { pageHead } from "@/lib/pageHead";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Campus placement preparation",
      "Practise aptitude questions, take timed mock tests, prepare for interviews and build a resume for campus placements.",
    ),
  component: HomePage,
});
