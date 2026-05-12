import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const name = user?.email ?? "estudiante";

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">Hola 👋</h1>
      <p className="text-muted-foreground mt-1 text-sm">{name}</p>
      <p className="text-muted-foreground mt-4">
        Aquí van a estar tus notas. Estamos terminando la conexión con el sistema de UCAT — pronto
        vas a ver tu promedio, tu evolución y qué necesitas para pasar.
      </p>
      <div className="border-border bg-muted/30 mt-8 rounded-xl border border-dashed p-10 text-center">
        <p className="text-muted-foreground text-sm">Dashboard · placeholder de Sprint 0</p>
      </div>
    </main>
  );
}
