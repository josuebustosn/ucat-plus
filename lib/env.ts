import { z } from "zod";

/**
 * Variables de entorno tipadas y validadas con zod.
 *
 * Si falta o está mal una variable requerida, esto revienta con un mensaje claro al
 * arrancar/buildear — mejor que un `undefined` silencioso reventando en runtime.
 *
 * - `clientEnv`  → variables `NEXT_PUBLIC_*` (disponibles también en el browser).
 * - `serverEnv`  → variables solo de servidor (service role, claves, etc.). Acceder a esto
 *   desde el cliente es un bug y lanza un error explícito.
 *
 * IMPORTANTE: cada variable se accede por su nombre LITERAL (`process.env.NEXT_PUBLIC_X`),
 * nunca iterando `process.env`. En el bundle del browser, Next.js solo reemplaza los accesos
 * literales por su valor; iterar `process.env` devuelve un objeto vacío en el cliente y haría
 * fallar la validación. Es el mismo patrón "runtimeEnv" que usa t3-env.
 */

const ClientSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url("NEXT_PUBLIC_SUPABASE_URL debe ser una URL válida"),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, "Falta NEXT_PUBLIC_SUPABASE_ANON_KEY"),
});

const ServerSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, "Falta SUPABASE_SERVICE_ROLE_KEY"),
  APP_ENCRYPTION_KEY: z
    .string()
    .min(32, "APP_ENCRYPTION_KEY debe tener al menos 32 caracteres — genera una con: openssl rand -base64 32"),
  // Reservada para la capa de IA (Sprint 4). Opcional por ahora.
  GEMINI_API_KEY: z.string().min(1).optional(),
});

function parseEnv<S extends z.ZodTypeAny>(
  schema: S,
  scope: string,
  raw: Record<string, string | undefined>,
): z.infer<S> {
  // Trata `KEY=""` como "no seteada" (las vacías son ruido, no valores).
  const normalized = Object.fromEntries(
    Object.entries(raw).map(([key, value]) => [key, value === "" ? undefined : value]),
  );
  const result = schema.safeParse(normalized);
  if (!result.success) {
    const details = result.error.issues
      .map((i) => `  • ${i.path.join(".") || "(raíz)"}: ${i.message}`)
      .join("\n");
    throw new Error(
      `Variables de entorno inválidas (${scope}):\n${details}\n` +
        `Revisa tu .env.local contra .env.example.`,
    );
  }
  return result.data;
}

export const clientEnv = parseEnv(ClientSchema, "cliente", {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
});

export const serverEnv: z.infer<typeof ServerSchema> =
  typeof window === "undefined"
    ? parseEnv(ServerSchema, "servidor", {
        SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
        APP_ENCRYPTION_KEY: process.env.APP_ENCRYPTION_KEY,
        GEMINI_API_KEY: process.env.GEMINI_API_KEY,
      })
    : new Proxy({} as z.infer<typeof ServerSchema>, {
        get(_target, prop) {
          throw new Error(
            `serverEnv.${String(prop)} no existe en el cliente. Mueve este código al servidor ` +
              `(Server Component / Route Handler / Server Action / Edge Function).`,
          );
        },
      });
