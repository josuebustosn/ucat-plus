"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

/**
 * Providers de cliente que envuelven toda la app (TanStack Query, etc.).
 * `{children}` se sigue renderizando en el servidor — pasar children como prop a un
 * Client Component no los convierte en client.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Las notas no cambian a cada segundo: cache "fresca" 1 min por defecto.
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
