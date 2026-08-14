import { createFileRoute } from "@tanstack/react-router";
import Dashboard from "@/pages/Dashboard";

const title = "Dashboard — Content Manager Portal";
const description =
  "Track total, done, in-progress, pending and delayed content, plus upcoming items and your next 7 days of content.";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: Dashboard,
});
