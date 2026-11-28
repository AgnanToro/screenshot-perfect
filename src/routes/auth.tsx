import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "@/components/store/auth-form";
import { metadata } from "@/lib/store/model";
export const Route = createFileRoute("/auth")({
  head: () =>
    metadata(
      "Masuk",
      "Masuk ke akun Schizo untuk melihat pesanan, pembayaran dan bukti transaksi.",
    ),
  component: () => <AuthForm />,
});
