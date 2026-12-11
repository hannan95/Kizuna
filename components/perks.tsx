import { Reveal } from "@/components/reveal";
import { Sparkle } from "@/components/sparkle";
import { brand } from "@/config/brand";

export function Perks() {
  const { eyebrow, heading, items } = brand.perks;

  return (
    <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
      <Reveal className="max-w-xl">
        <p className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.32em] text-burgundy/60">
          <Sparkle className="h-3 w-3" />
          {eyebrow}
        </p>
        <h2 className="mt-4 font-display text-[clamp(2rem,4.5vw,3rem)] leading-[1.1] text-burgundy">
          {heading}
        </h2>
      </Reveal>

      <ul className="mt-9 grid gap-4 sm:grid-cols-3 sm:gap-5">
        {items.map((item, index) => (
          <Reveal key={item.title} delay={index * 90}>
            <li className="group h-full rounded-charm bg-white p-6 shadow-soft ring-1 ring-white/60 transition-transform duration-500 ease-[var(--ease-charm)] hover:-translate-y-1.5 sm:p-7">
              <span
                aria-hidden="true"
                className="grid h-11 w-11 place-items-center rounded-full bg-pink text-burgundy transition-colors duration-500 group-hover:bg-burgundy group-hover:text-pink"
              >
                <Sparkle className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-display text-2xl leading-tight text-burgundy">
                {item.title}
              </h3>
              <p className="mt-2.5 text-[14px] leading-relaxed text-burgundy/75">{item.body}</p>
            </li>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
