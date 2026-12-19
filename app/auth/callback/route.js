
import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

export async function GET(request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");

  const requestedNext = url.searchParams.get("next");

  const safeNext =
    requestedNext &&
    requestedNext.startsWith("/") &&
    !requestedNext.startsWith("//")
      ? requestedNext
      : null;

  let response = NextResponse.redirect(
    new URL("/auth/login", url.origin)
  );

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
          });

          response = NextResponse.redirect(
            new URL("/auth/login", url.origin)
          );

          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        }
      }
    }
  );

  if (!code) {
    return NextResponse.redirect(
      new URL("/auth/login?error=missing_code", url.origin)
    );
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      new URL("/auth/login?error=authentication_failed", url.origin)
    );
  }

  // Email verification redirects back to login.
  if (safeNext) {
    return NextResponse.redirect(
      new URL(safeNext, url.origin),
      {
        headers: response.headers
      }
    );
  }

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(
      new URL("/auth/login?error=authentication_failed", url.origin)
    );
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    await supabase.auth.signOut();

    return NextResponse.redirect(
      new URL("/auth/login?error=profile_not_found", url.origin)
    );
  }

  const destination =
    profile.role === "admin" ? "/admin" : "/dashboard";

  const finalResponse = NextResponse.redirect(
    new URL(destination, url.origin)
  );

  response.cookies.getAll().forEach((cookie) => {
    finalResponse.cookies.set(cookie);
  });

  return finalResponse;
}
