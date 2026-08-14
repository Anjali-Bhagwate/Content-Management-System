import { createFileRoute } from "@tanstack/react-router";
import ContentPage from "@/pages/Content";

const title = "Content — Content Manager Portal";
const description =
  "Search, filter and manage every content item by platform, type, status and planned date.";

export const Route = createFileRoute("/content")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search["q"] === "string" ? (search["q"] as string) : undefined,
    status: typeof search["status"] === "string" ? (search["status"] as string) : undefined,
  }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: ContentPage,
});
