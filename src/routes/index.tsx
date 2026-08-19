import { createFileRoute } from "@tanstack/react-router";

import { RoleDashboard } from "@/components/dashboards";

const title = "XLRI Delhi Complaint Routing Portal";
const description =
  "Route campus complaints to the right XLRI Delhi committee and track them to resolution across student, committee, SAC and administration views.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: Index,
});

function Index() {
  return <RoleDashboard />;
}
