import { createFileRoute } from "@tanstack/react-router";
import { AdminOrders } from "@/components/store/admin-orders";
import { ordersQuery } from "@/lib/store/queries";
import { metadata } from "@/lib/store/model";
export const Route = createFileRoute("/_authenticated/admin/pickup")({
  head: () =>
    metadata(
      "Pengambilan Barang",
      "Aktifkan bukti, pindai QR dan konfirmasi pengambilan barang Schizo.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(ordersQuery),
  component: () => <AdminOrders mode="pickup" />,
});
