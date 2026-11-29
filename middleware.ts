import { auth } from "@/auth";
export default auth((req) => {
  if (!req.auth) return Response.redirect(new URL("/login", req.nextUrl.origin));
});
export const config = { matcher: ["/sites/:path*"], runtime: "nodejs" };
