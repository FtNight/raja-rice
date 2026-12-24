import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { BrandLogo } from "@/components/BrandLogo";
import { LoginForm } from "@/components/AuthForms";
import { sanitizeRedirectPath } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Masuk Akun",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const params = await searchParams;
  const safeRedirect = params.redirect
    ? sanitizeRedirectPath(params.redirect, "")
    : "";

  const user = await getCurrentUser();
  if (user) {
    redirect(user.role === "ADMIN" ? "/admin" : safeRedirect || "/akun");
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-md flex-col justify-center px-4 py-12">
      <div className="mb-6 text-center">
        <Link href="/" className="inline-block">
          <BrandLogo />
        </Link>
        <h1 className="mt-5 font-serif text-3xl font-bold text-forest-800">
          Selamat Datang Kembali
        </h1>
        <p className="mt-1.5 text-sm text-stone-600">
          Masuk ke akun RAJA RICE untuk melanjutkan belanja atau melihat riwayat pesanan.
        </p>
      </div>

      <div className="card p-6 sm:p-8">
        <LoginForm redirectTo={safeRedirect || undefined} />
      </div>
    </div>
  );
}
