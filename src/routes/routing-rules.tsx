import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { CATEGORIES, committeeById } from "@/lib/mock-data";
import { usePortal } from "@/lib/portal-store";

const title = "Routing rules — XLRI Delhi Complaint Routing Portal";
const description =
  "Category-to-committee routing rules and SLA targets that decide where each campus complaint is sent.";

export const Route = createFileRoute("/routing-rules")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: RoutingRules,
});

function RoutingRules() {
  const { role } = usePortal();

  if (role !== "System Admin") {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-dashed p-10 text-center">
        <h1 className="text-xl">Restricted</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Switch the demo role to <strong>System Admin</strong> to view routing configuration.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl sm:text-3xl">Routing rules</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Each complaint category has exactly one owning committee. New complaints inherit the committee SLA.
      </p>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {CATEGORIES.map((cat) => {
          const committee = committeeById(cat.committee);
          return (
            <div
              key={cat.id}
              className="flex items-center justify-between gap-3 rounded-xl border bg-card p-4 shadow-card"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold">{cat.label}</p>
                <p className="text-xs text-muted-foreground">Default priority: {cat.defaultPriority}</p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 text-right">
                <p className="truncate text-sm font-semibold text-primary">{committee.short}</p>
                <p className="text-xs text-muted-foreground">SLA {committee.slaDays}d</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
