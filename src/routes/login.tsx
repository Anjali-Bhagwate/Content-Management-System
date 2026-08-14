import { createFileRoute } from "@tanstack/react-router";
import Login from "@/pages/Login";

const title = "Sign in — Content Manager Portal";
const description = "Sign in with your work Google account to access the content portal.";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: Login,
});
