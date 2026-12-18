
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function registerAction(formData) {
  const fullName = formData.get("full_name")?.trim();
  const email = formData.get("email")?.trim();
  const password = formData.get("password");

  if (!fullName || !email || !password || password.length < 8) {
    redirect("/auth/register?error=invalid");
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  });

  if (error) {
    console.error("Registration error:", error.message);
    redirect("/auth/register?error=signup");
  }

  redirect("/auth/login?message=check-email");
}

export async function loginAction(formData) {
  const email = formData.get("email")?.trim();
  const password = formData.get("password");

  if (!email || !password) {
    redirect("/auth/login?error=invalid");
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    redirect("/auth/login?error=login");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login?error=login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError) {
    console.error("Profile error:", profileError.message);
    redirect("/auth/login?error=profile");
  }

  if (profile?.role === "admin") {
    redirect("/admin/dashboard");
  }

  redirect("/account");
}

export async function logoutAction() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  redirect("/auth/login");
}
