import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const CACHE_HEADERS = ["Cache-Control", "Expires", "Pragma"] as const;

export async function updateSession(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !publishableKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY environment variable.",
    );
  }

  let supabaseResponse = NextResponse.next({ request });

  const copyCacheHeaders = (response: NextResponse) => {
    for (const header of CACHE_HEADERS) {
      const value = supabaseResponse.headers.get(header);
      if (value !== null) {
        response.headers.set(header, value);
      }
    }
  };

  const supabase = createServerClient(supabaseUrl, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }

        const nextResponse = NextResponse.next({ request });
        copyCacheHeaders(nextResponse);

        for (const { name, value, options } of cookiesToSet) {
          nextResponse.cookies.set(name, value, options);
        }

        supabaseResponse = nextResponse;
      },
    },
  });

  await supabase.auth.getClaims();

  return supabaseResponse;
}
