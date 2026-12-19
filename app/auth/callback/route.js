
import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

export async function GET(request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const requestedNext = url.searchParams.get("next");

  const safeNext =
    requestedNext?.startsWith("/") &&
    !requestedNext.startsWith("//")
      ? requestedNext
      : null;

  if (!code) {
    return NextResponse.redirect(
      new URL("/auth/login?error=missing_code", url.origin)
    );
  }

  const cookieChanges = [];
  const requestCookies = request.cookies;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return requestCookies.getAll();
        },
        setAll(cookies) {
          cookies.forEach(({ name, value, options }) => {
            requestCookies.set(name, value);
            cookieChanges.push({ name, value, options });
          });
        }
      }
    }
  );

  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      new URL("/auth/login?error=authentication_failed", url.origin)
    );
  }

  let destination;

  if (safeNext) {
    // Email verification flow.
    await supabase.auth.signOut();
    destination = safeNext;
  } else {
    // Google login flow.
    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser();

    if (userError || !user) {
      await supabase.auth.signOut();
      destination = "/auth/login?error=authentication_failed";
    } else {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        destination = "/auth/login?error=profile_not_found";
      } else {
        destination =
          profile.role === "admin" ? "/admin" : "/dashboard";
      }
    }
  }

  const response = NextResponse.redirect(
    new URL(destination, url.origin)
  );

  cookieChanges.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });

  return response;
}
