import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORIES, committeeById, routeCategory, type Priority } from "@/lib/mock-data";
import { usePortal } from "@/lib/portal-store";

const title = "Raise a complaint — XLRI Delhi Complaint Routing Portal";
const description =
  "Submit a campus complaint and see exactly which XLRI Delhi committee it will be routed to, with its resolution SLA.";

export const Route = createFileRoute("/new")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: NewComplaint,
});

const PRIORITIES: Priority[] = ["Low", "Medium", "High", "Critical"];

function NewComplaint() {
  const { createComplaint, role } = usePortal();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    categoryId: "",
    priority: "Medium" as Priority,
    anonymous: false,
  });

  const category = CATEGORIES.find((c) => c.id === form.categoryId);
  const committee = category ? committeeById(routeCategory(category.id)) : null;
  const canSubmit = form.title.trim().length > 4 && form.description.trim().length > 9 && !!category;

  if (role !== "Student") {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-dashed p-10 text-center">
        <h1 className="text-xl">Student action</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Switch the demo role to <strong>Student</strong> in the top bar to raise a complaint.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl sm:text-3xl">Raise a complaint</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Pick a category and the portal routes your complaint to the committee that owns it.
      </p>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <form
          className="rounded-2xl border bg-card p-5 shadow-card"
          onSubmit={(e) => {
            e.preventDefault();
            if (!canSubmit) return;
            const id = createComplaint(form);
            toast.success(`${id} routed to ${committee?.short}`);
            navigate({ to: "/complaints/$id", params: { id } });
          }}
        >
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Short summary of the issue"
                className="mt-1.5 h-10 bg-background"
              />
            </div>

            <div>
              <Label htmlFor="category">Category</Label>
              <Select
                value={form.categoryId}
                onValueChange={(v) =>
                  setForm((f) => ({
                    ...f,
                    categoryId: v,
                    priority: CATEGORIES.find((c) => c.id === v)?.defaultPriority ?? f.priority,
                  }))
                }
              >
                <SelectTrigger id="category" className="mt-1.5 h-10 bg-background">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="priority">Priority</Label>
              <Select
                value={form.priority}
                onValueChange={(v) => setForm((f) => ({ ...f, priority: v as Priority }))}
              >
                <SelectTrigger id="priority" className="mt-1.5 h-10 bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="description">What happened?</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Dates, location, people involved and what you'd like resolved"
                className="mt-1.5 min-h-32 bg-background"
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <p className="text-sm font-semibold">Submit anonymously</p>
                <p className="text-xs text-muted-foreground">Your name is hidden from committee members.</p>
              </div>
              <Switch
                checked={form.anonymous}
                onCheckedChange={(v) => setForm((f) => ({ ...f, anonymous: v }))}
                aria-label="Submit anonymously"
              />
            </div>

            <Button type="submit" disabled={!canSubmit} className="w-full">
              Submit complaint <ArrowRight className="ml-1 size-4" />
            </Button>
          </div>
        </form>

        <aside className="rounded-2xl border bg-surface p-5">
          <h2 className="text-lg">Where this goes</h2>
          {committee ? (
            <div className="mt-3 space-y-3 text-sm">
              <p className="font-display text-2xl text-primary">{committee.name}</p>
              <p className="text-muted-foreground">Head: {committee.head}</p>
              <p className="text-muted-foreground">
                Target resolution: <strong>{committee.slaDays} days</strong>
              </p>
              <p className="text-muted-foreground">
                {committee.members.length} members available for assignment.
              </p>
              {committee.id === "grievance-icc" ? (
                <p className="inline-flex items-start gap-2 rounded-lg bg-destructive/10 p-3 text-xs text-destructive">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0" />
                  Sensitive category — handled confidentially by the ICC panel.
                </p>
              ) : null}
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              Choose a category to see the committee, its head and the resolution SLA before you submit.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
