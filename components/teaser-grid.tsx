import Image from "next/image";

import { Reveal } from "@/components/reveal";
import { Sparkle } from "@/components/sparkle";
import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";

export function TeaserGrid() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
      <Reveal className="max-w-xl">
        <p className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.32em] text-burgundy/60">
          <Sparkle className="h-3 w-3" />A first look
        </p>
        <h2 className="mt-4 font-display text-[clamp(2rem,4.5vw,3rem)] leading-[1.1] text-burgundy">
          Collected, never matched.
        </h2>
        <p className="mt-4 text-[15px] leading-relaxed text-burgundy/75">
          Each link is chosen on its own and clicked into the next. Enamel, silver, rose gold and a
          little sparkle — a few of the pieces from the first collection.
        </p>
      </Reveal>

      <div className="mt-9 grid grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4">
        {brand.preview.map((image, index) => (
          <Reveal key={image.src} delay={index * 90}>
            <figure
              className={cn(
                "group relative overflow-hidden rounded-charm bg-white p-2 shadow-soft transition-transform duration-500 ease-[var(--ease-charm)] hover:-translate-y-1.5",
                index % 2 === 1 ? "lg:mt-10" : "",
              )}
            >
              <div className="relative aspect-square overflow-hidden rounded-[1.35rem] bg-pink-mist">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 1024px) 23vw, (min-width: 640px) 45vw, 46vw"
                  className="object-cover transition-transform duration-[900ms] ease-[var(--ease-charm)] group-hover:scale-[1.05]"
                />
              </div>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
