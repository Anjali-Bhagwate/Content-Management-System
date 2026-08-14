import { createFileRoute } from "@tanstack/react-router";
import AddContent from "@/pages/AddContent";

const title = "Add Content — Content Manager Portal";
const description =
  "Add a new content item with platform, type, planned date, status, creative and published links.";

export const Route = createFileRoute("/add")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: AddContent,
});
