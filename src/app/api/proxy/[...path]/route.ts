import { cookies } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";
import { BACKEND_URL, TOKEN_COOKIE, USER_COOKIE } from "@/lib/session";

// Browser → Next → backend. The Clerk token stays in an httpOnly cookie and never reaches client JS.
async function forward(req: NextRequest, ctx: RouteContext<"/api/proxy/[...path]">) {
  const { path } = await ctx.params;
  const jar = await cookies();
  const token = jar.get(TOKEN_COOKIE)?.value;

  const headers = new Headers();
  const contentType = req.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  if (token) headers.set("authorization", `Bearer ${token}`);

  const hasBody = !["GET", "HEAD"].includes(req.method);
  const upstream = await fetch(`${BACKEND_URL}/api/v1/${path.join("/")}${req.nextUrl.search}`, {
    method: req.method,
    headers,
    body: hasBody ? await req.arrayBuffer() : undefined,
    cache: "no-store",
  }).catch(() => null);

  if (!upstream) {
    return NextResponse.json(
      { success: false, message: "The CodeAssess API is unreachable", errors: [] },
      { status: 502 },
    );
  }

  const res = new NextResponse(upstream.body, { status: upstream.status });
  for (const h of ["content-type", "content-disposition"]) {
    const v = upstream.headers.get(h);
    if (v) res.headers.set(h, v);
  }
  if (upstream.status === 401) {
    res.cookies.delete(TOKEN_COOKIE);
    res.cookies.delete(USER_COOKIE);
  }
  return res;
}

export const GET = forward;
export const POST = forward;
export const PUT = forward;
export const PATCH = forward;
export const DELETE = forward;
