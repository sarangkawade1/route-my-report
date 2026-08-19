import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";

import { ComplaintCard } from "@/components/ComplaintCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { COMMITTEES, STATUSES } from "@/lib/mock-data";
import { usePortal } from "@/lib/portal-store";

const title = "All complaints — XLRI Delhi Complaint Routing Portal";
const description =
  "Search, filter and triage campus complaints by status and owning committee inside the XLRI Delhi routing portal.";

export const Route = createFileRoute("/complaints/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: ComplaintsList,
});

function ComplaintsList() {
  const { visibleComplaints, role } = usePortal();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [committee, setCommittee] = useState("all");

  const items = useMemo(
    () =>
      visibleComplaints.filter((c) => {
        const q = query.trim().toLowerCase();
        const matchQ =
          !q ||
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q);
        return matchQ && (status === "all" || c.status === status) && (committee === "all" || c.committee === committee);
      }),
    [visibleComplaints, query, status, committee],
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl">Complaints</h1>
          <p className="text-sm text-muted-foreground">
            {role === "Student"
              ? "Every complaint you have raised."
              : role === "Committee Member" || role === "Committee Head"
                ? "Complaints routed to your committee."
                : "All complaints across campus committees."}
          </p>
        </div>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
          {items.length} showing
        </span>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title or ID"
            className="h-10 bg-card pl-9"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="h-10 bg-card" aria-label="Filter by status">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={committee} onValueChange={setCommittee}>
          <SelectTrigger className="h-10 bg-card" aria-label="Filter by committee">
            <SelectValue placeholder="Committee" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All committees</SelectItem>
            {COMMITTEES.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.short}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {items.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
          No complaints match these filters.
        </div>
      ) : (
        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {items.map((c) => (
            <ComplaintCard key={c.id} complaint={c} />
          ))}
        </div>
      )}
    </div>
  );
}
