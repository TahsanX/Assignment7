import { type NextRequest, NextResponse } from "next/server";

type Role = "ADMIN" | "COMPANY" | "CANDIDATE";

const AREA_ROLE: Record<string, Role> = {
  "/admin": "ADMIN",
  "/company": "COMPANY",
  "/candidate": "CANDIDATE",
};
const HOME: Record<Role, string> = { ADMIN: "/admin", COMPANY: "/company", CANDIDATE: "/candidate" };
const SIGNED_IN_ONLY = ["/notifications", "/payment", "/invitations"];
const GUEST_ONLY = ["/login", "/register"];

function readRole(req: NextRequest): Role | null {
  const token = req.cookies.get("ca_token")?.value;
  const raw = req.cookies.get("ca_user")?.value;
  if (!token || !raw) return null;
  try {
    const json = atob(raw.replace(/-/g, "+").replace(/_/g, "/"));
    const role = (JSON.parse(json) as { role?: Role }).role;
    return role && role in HOME ? role : null;
  } catch {
    return null;
  }
}

// Route-level RBAC. The backend still authorizes every API call; this keeps users out of
// screens their role cannot use and sends guests to login with a return path.
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const role = readRole(req);

  if (GUEST_ONLY.some((p) => pathname.startsWith(p))) {
    return role ? NextResponse.redirect(new URL(HOME[role], req.url)) : NextResponse.next();
  }

  const area = Object.keys(AREA_ROLE).find((p) => pathname === p || pathname.startsWith(`${p}/`));
  const needsAuth = area || SIGNED_IN_ONLY.some((p) => pathname.startsWith(p));
  if (!needsAuth) return NextResponse.next();

  if (!role) {
    const login = new URL("/login", req.url);
    login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  }
  if (area && AREA_ROLE[area] !== role) {
    const denied = new URL(HOME[role], req.url);
    denied.searchParams.set("denied", "1");
    return NextResponse.redirect(denied);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/company/:path*",
    "/candidate/:path*",
    "/notifications/:path*",
    "/payment/:path*",
    "/invitations/:path*",
    "/login",
    "/register",
  ],
};
