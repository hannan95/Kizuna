import { Reveal } from "@/components/reveal";
import { Sparkle } from "@/components/sparkle";
import { brand } from "@/config/brand";

export function Story() {
  const { eyebrow, heading, paragraphs } = brand.story;

  return (
    <section className="mx-auto max-w-6xl px-5 pb-14 sm:px-8 sm:pb-20">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-white/85 p-7 shadow-soft ring-1 ring-white/60 sm:p-11 lg:p-14">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-3 -top-8 select-none font-sans text-[9rem] leading-none text-pink/70 sm:text-[13rem]"
          >
            {brand.kanji}
          </span>

          <div className="relative max-w-2xl">
            <p className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.32em] text-burgundy/60">
              <Sparkle className="h-3 w-3" />
              {eyebrow}
            </p>
            <h2 className="mt-4 font-display text-[clamp(1.9rem,4vw,2.9rem)] leading-[1.12] text-burgundy">
              {heading}
            </h2>
            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-burgundy/80">
              {paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
