import { createFileRoute } from "@tanstack/react-router";
import { AdminOrders } from "@/components/store/admin-orders";
import { ordersQuery } from "@/lib/store/queries";
import { metadata } from "@/lib/store/model";
export const Route = createFileRoute("/_authenticated/admin/payments")({
  head: () =>
    metadata(
      "Verifikasi Pembayaran",
      "Periksa bukti transfer dan verifikasi pembayaran manual Schizo.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(ordersQuery),
  component: () => <AdminOrders mode="payments" />,
});
