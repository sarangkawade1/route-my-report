import { createFileRoute } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { COMMITTEES, STATUSES, isBreached } from "@/lib/mock-data";
import { usePortal } from "@/lib/portal-store";

const title = "Grievance analytics — XLRI Delhi Complaint Routing Portal";
const description =
  "Committee load, SLA breaches and status distribution for campus complaints at XLRI Delhi-NCR.";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: Analytics;
});

const PIE_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
  "var(--color-muted-foreground)",
];

function Analytics() {
  const { complaints } = usePortal();

  const byCommittee = COMMITTEES.map((c) => {
    const list = complaints.filter((x) => x.committee === c.id);
    return {
      name: c.short,
      open: list.filter((x) => x.status !== "Resolved" && x.status !== "Closed").length,
      breached: list.filter(isBreached).length,
    };
  });

  const byStatus = STATUSES.map((s) => ({
    name: s,
    value: complaints.filter((c) => c.status === s).length,
  })).filter((d) => d.value > 0);

  return (
    <div>
      <h1 className="text-2xl sm:text-3xl">Grievance analytics</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Aggregated from {complaints.length} complaints in the demo dataset.
      </p>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5 shadow-card">
          <h2 className="text-lg">Open load by committee</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCommittee} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-25} textAnchor="end" height={60} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-card)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="open" name="Open" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="breached" name="Past SLA" fill="var(--color-chart-3)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-card">
          <h2 className="text-lg">Status distribution</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byStatus} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={3}>
                  {byStatus.map((entry, i) => (
                    <Cell key={entry.name} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "var(--color-card)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {byStatus.map((s, i) => (
              <span key={s.name} className="inline-flex items-center gap-1.5">
                <span
                  className="size-2 rounded-full"
                  style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
                />
                {s.name} ({s.value})
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border bg-card shadow-card">
        <table className="w-full text-sm">
          <thead className="bg-surface text-left text-xs tracking-widest text-muted-foreground uppercase">
            <tr>
              <th className="px-4 py-3">Committee</th>
              <th className="px-4 py-3">Head</th>
              <th className="px-4 py-3">SLA</th>
              <th className="px-4 py-3">Open</th>
              <th className="px-4 py-3">Past SLA</th>
            </tr>
          </thead>
          <tbody>
            {COMMITTEES.map((c, i) => (
              <tr key={c.id} className="border-t">
                <td className="px-4 py-3 font-semibold">{c.short}</td>
                <td className="px-4 py-3 text-muted-foreground">{c.head}</td>
                <td className="px-4 py-3 text-muted-foreground">{c.slaDays}d</td>
                <td className="px-4 py-3">{byCommittee[i]?.open ?? 0}</td>
                <td className="px-4 py-3 text-destructive">{byCommittee[i]?.breached ?? 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
