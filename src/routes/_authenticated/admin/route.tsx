import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { adminCheck } from "@/lib/store/queries";
export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async () => {
    if (!(await adminCheck())) throw redirect({ to: "/dashboard" });
  },
  component: () => <Outlet />,
});
