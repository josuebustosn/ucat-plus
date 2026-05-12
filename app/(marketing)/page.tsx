import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export default function MarketingHome() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <span className="border-border text-muted-foreground mb-5 inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium tracking-wide">
        Beta · proyecto no oficial
      </span>

      <h1 className="from-foreground to-muted-foreground bg-gradient-to-b bg-clip-text text-5xl font-semibold tracking-tight text-transparent sm:text-6xl">
        UCAT<span className="text-muted-foreground/60">+</span>
      </h1>

      <p className="text-muted-foreground mt-5 max-w-md text-lg text-balance">
        Tus notas de la UCAT, como deberían verse. Tu promedio, tu evolución, qué necesitas para
        pasar — y un poco de IA para entender cómo vas.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/signup" className={buttonVariants({ size: "lg", className: "rounded-full" })}>
          Crear cuenta
        </Link>
        <Link
          href="/login"
          className={buttonVariants({ variant: "outline", size: "lg", className: "rounded-full" })}
        >
          Ya tengo cuenta
        </Link>
      </div>

      <p className="text-muted-foreground/60 mt-20 text-xs">Sprint 0 · placeholder de la landing</p>
    </main>
  );
}
