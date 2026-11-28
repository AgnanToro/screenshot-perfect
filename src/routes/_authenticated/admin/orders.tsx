import { createFileRoute } from "@tanstack/react-router";
import { AdminOrders } from "@/components/store/admin-orders";
import { ordersQuery } from "@/lib/store/queries";
import { metadata } from "@/lib/store/model";
export const Route = createFileRoute("/_authenticated/admin/orders")({
  head: () => metadata("Manajemen Pesanan", "Kelola pesanan dan file desain pelanggan Schizo."),
  loader: ({ context }) => context.queryClient.ensureQueryData(ordersQuery),
  component: () => <AdminOrders />,
});
