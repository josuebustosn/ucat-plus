import { type NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Corre en todo MENOS:
     *  - _next/static, _next/image (assets internos de Next)
     *  - favicon.ico y archivos de imagen estáticos
     * La sesión se refresca en el resto para que `getUser()` esté siempre fresco.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico)$).*)",
  ],
};
