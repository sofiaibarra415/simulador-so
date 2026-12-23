import { Character } from "@/components/Character";
import { Simulator } from "@/components/Simulator";
import { CAST } from "@/sim/cast";

const LINK = "font-semibold underline underline-offset-4 hover:text-red";

export default function Home() {
  return (
    <main className="mx-auto max-w-[92rem] px-4 pb-44 pt-8 sm:px-8 sm:pb-32">
      <header className="mb-8">
        {/* Stretched, like the lettering of a seventies poster. The padding makes up for it. */}
        <h1 className="origin-top scale-y-140 pb-[1em] pt-[0.15em] font-display text-[clamp(2.4rem,7.3vw,6.9rem)] uppercase leading-none text-red sm:pb-[0.45em]">
          <span className="max-sm:block">¿Quién usa</span> la CPU?
        </h1>
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <p className="max-w-2xl text-lg">
            Un sistema operativo, por dentro. Hay una sola CPU y varios programas que la quieren.
            Elegí cómo se reparte, dale Play y seguí a los personajes.
          </p>
          <div className="flex gap-2">
            {CAST.map(({ name }, index) => (
              <Character key={name} program={index} className="w-14 sm:w-20" />
            ))}
          </div>
        </div>
      </header>

      <Simulator />

      <footer className="mt-20 max-w-3xl space-y-4">
        <h2 className="font-display text-3xl uppercase text-red">De dónde sale</h2>
        <p>
          Es el trabajo práctico de Sistemas Operativos que hice en la universidad con{" "}
          <strong>Martin Tchurukian</strong> y <strong>Nicole Lopez Botto</strong>. La cátedra nos dio el
          hardware simulado (CPU, memoria, reloj e impresora) y nosotros programamos el kernel en Python:
          los procesos, las interrupciones, los cuatro algoritmos para repartir la CPU y la memoria paginada.
        </p>
        <p>
          El original mostraba todo como texto en una consola. Esta versión la hice para que se pueda ver:
          pasé el kernel a TypeScript y comprobé, con casos de prueba, que se comporte igual que el de Python.
        </p>
        <p className="flex flex-wrap gap-x-6 gap-y-2">
          <a className={LINK} href="https://github.com/sofiaibarra415/simulador-so">
            Ver el código
          </a>
          <a className={LINK} href="https://sofia-carolina-ibarra.vercel.app/">
            Mi portfolio
          </a>
        </p>
        <p className="text-sm">Sofía Ibarra. Ilustraciones y diseño inspirados en los collages de pósters retro.</p>
      </footer>
    </main>
  );
}
