import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: "customer" | "admin";
};

type ProfileRow = {
  full_name: string;
  phone: string | null;
  role: "customer" | "admin";
};

function isProfileRow(value: unknown): value is ProfileRow {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const profile = value as Record<string, unknown>;

  return (
    typeof profile.full_name === "string" &&
    (typeof profile.phone === "string" || profile.phone === null) &&
    (profile.role === "customer" || profile.role === "admin")
  );
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  // Auth lib (getClaims/getSession) reads Date.now() internally. Awaiting io()
  // keeps this helper out of prerender shells so the read happens per request.
  await io();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error) {
    if (error.name === "AuthSessionMissingError") {
      return null;
    }

    throw error;
  }

  const subject = data?.claims.sub;
  const email = data?.claims.email;

  if (typeof subject !== "string" || typeof email !== "string") {
    return null;
  }

  const { data: profileData, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, phone, role")
    .eq("id", subject)
    .maybeSingle();

  if (profileError) {
    throw profileError;
  }

  const profile: unknown = profileData;
  if (!isProfileRow(profile)) {
    return null;
  }

  return {
    id: subject,
    email,
    fullName: profile.full_name,
    phone: profile.phone,
    role: profile.role,
  };
}

export async function requireUser(): Promise<AuthUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?next=/account");
  }

  return user;
}

export async function requireAdmin(): Promise<AuthUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?next=/admin");
  }

  if (user.role !== "admin") {
    notFound();
  }

  return user;
}
