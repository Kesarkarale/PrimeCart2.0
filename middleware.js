
import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

export async function middleware(request) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          response = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        }
      }
    }
  );

  const {
    data: { user }
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  if (!user) {
    if (
      pathname.startsWith("/admin") ||
      pathname.startsWith("/dashboard")
    ) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);

      return NextResponse.redirect(loginUrl);
    }

    return response;
  }

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/dashboard")
  ) {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (error || !profile) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("error", "profile_not_found");

      return NextResponse.redirect(loginUrl);
    }

    if (
      pathname.startsWith("/admin") &&
      profile.role !== "admin"
    ) {
      return NextResponse.redirect(
        new URL("/dashboard", request.url)
      );
    }

    if (
      pathname.startsWith("/dashboard") &&
      profile.role === "admin"
    ) {
      return NextResponse.redirect(
        new URL("/admin", request.url)
      );
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*"
  ]
};
