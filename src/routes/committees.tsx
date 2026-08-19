import { createFileRoute } from "@tanstack/react-router";
import { Crown, Users } from "lucide-react";

import { CATEGORIES, COMMITTEES, isBreached } from "@/lib/mock-data";
import { usePortal } from "@/lib/portal-store";

const title = "Committees — XLRI Delhi Complaint Routing Portal";
const description =
  "Directory of XLRI Delhi student committees, their heads, members, SLA targets and current complaint load.";

export const Route = createFileRoute("/committees")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: Committees,
});

function Committees() {
  const { complaints } = usePortal();

  return (
    <div>
      <h1 className="text-2xl sm:text-3xl">Committees</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Who owns what, and how loaded each committee currently is.
      </p>

      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {COMMITTEES.map((c) => {
          const list = complaints.filter((x) => x.committee === c.id);
          const openCount = list.filter((x) => x.status !== "Resolved" && x.status !== "Closed").length;
          return (
            <article key={c.id} className="rounded-2xl border bg-card p-5 shadow-card">
              <h2 className="text-lg leading-snug">{c.name}</h2>
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm">
                <Crown className="size-3.5 text-gold" />
                <span className="font-semibold">{c.head}</span>
                <span className="text-xs text-muted-foreground">Head</span>
              </p>
              <p className="mt-1 inline-flex items-start gap-1.5 text-xs text-muted-foreground">
                <Users className="mt-0.5 size-3.5 shrink-0" />
                {c.members.join(", ")}
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t pt-3 text-center">
                <div>
                  <p className="font-display text-2xl text-primary">{openCount}</p>
                  <p className="text-[11px] text-muted-foreground">Open</p>
                </div>
                <div>
                  <p className="font-display text-2xl">{c.slaDays}d</p>
                  <p className="text-[11px] text-muted-foreground">SLA</p>
                </div>
                <div>
                  <p className="font-display text-2xl text-destructive">{list.filter(isBreached).length}</p>
                  <p className="text-[11px] text-muted-foreground">Past SLA</p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {CATEGORIES.filter((cat) => cat.committee === c.id).map((cat) => (
                  <span key={cat.id} className="rounded-full bg-secondary px-2 py-0.5 text-xs">
                    {cat.label}
                  </span>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
