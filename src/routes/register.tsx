import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "@/components/store/auth-form";
import { metadata } from "@/lib/store/model";
export const Route = createFileRoute("/register")({
  head: () =>
    metadata(
      "Daftar Akun",
      "Buat akun pelanggan Schizo ScreenPrinting untuk memesan custom apparel dan merchandise.",
    ),
  component: () => <AuthForm register />,
});
