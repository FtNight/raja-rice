"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  clearSessionCookie,
  createSessionCookie,
  assertUserSession,
} from "@/lib/auth";
import { loginSchema, profileSchema, registerSchema } from "@/lib/validators";
import { sanitizeRedirectPath } from "@/lib/utils";
import { revalidatePath } from "next/cache";

export type ActionResult<T = undefined> = {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
};

export async function loginAction(formData: FormData): Promise<ActionResult<{ redirectTo: string }>> {
  const raw = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
  const redirectParam = String(formData.get("redirectTo") ?? "");

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      error: "Mohon periksa kembali email dan password Anda.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return { success: false, error: "Email atau password tidak sesuai." };
  }

  const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!valid) {
    return { success: false, error: "Email atau password tidak sesuai." };
  }

  await createSessionCookie({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  const defaultTarget = user.role === "ADMIN" ? "/admin" : "/akun";
  const target = redirectParam
    ? sanitizeRedirectPath(redirectParam, defaultTarget)
    : defaultTarget;

  // Cegah CUSTOMER diarahkan balik ke /admin
  const finalTarget =
    target.startsWith("/admin") && user.role !== "ADMIN" ? "/akun" : target;

  return { success: true, data: { redirectTo: finalTarget } };
}

export async function registerAction(
  formData: FormData
): Promise<ActionResult<{ redirectTo: string }>> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
  const redirectParam = String(formData.get("redirectTo") ?? "");

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      error: "Mohon lengkapi data pendaftaran dengan benar.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return {
      success: false,
      error: "Email ini sudah terdaftar. Silakan masuk atau gunakan email lain.",
    };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email,
      phone: parsed.data.phone,
      passwordHash,
      role: "CUSTOMER",
    },
  });

  await createSessionCookie({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  const target = redirectParam
    ? sanitizeRedirectPath(redirectParam, "/akun")
    : "/akun";
  const finalTarget = target.startsWith("/admin") ? "/akun" : target;

  return { success: true, data: { redirectTo: finalTarget } };
}

export async function logoutAction() {
  await clearSessionCookie();
  redirect("/");
}

export async function updateProfileAction(formData: FormData): Promise<ActionResult> {
  const session = await assertUserSession();
  const raw = {
    name: String(formData.get("name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    address: String(formData.get("address") ?? ""),
  };

  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      error: "Mohon periksa kembali data profil Anda.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  await prisma.user.update({
    where: { id: session.userId },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone,
      address: parsed.data.address,
    },
  });

  await createSessionCookie({
    ...session,
    name: parsed.data.name,
  });

  revalidatePath("/akun");
  revalidatePath("/checkout");
  return { success: true };
}
