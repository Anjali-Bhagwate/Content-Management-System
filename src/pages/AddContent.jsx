import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import Layout from "@/components/Layout";
import ContentForm from "@/components/ContentForm";
import { useApp } from "@/store/AppProvider";

export default function AddContent() {
  const { addContent } = useApp();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      const created = await addContent(values);
      toast.success("Content created", { description: `${created.id} · ${created.content}` });
      navigate({ to: "/content" });
    } catch {
      toast.error("Could not create content", { description: "Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout title="Add Content" breadcrumb={["Content", "Add Content"]}>
      <div className="mx-auto max-w-3xl">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Add Content</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Create a new item in your content plan. It appears instantly on the dashboard and
            calendar.
          </p>
        </div>
        <div className="mt-6">
          <ContentForm
            onSubmit={handleSubmit}
            onCancel={() => navigate({ to: "/content" })}
            submitting={submitting}
          />
        </div>
      </div>
    </Layout>
  );
}
