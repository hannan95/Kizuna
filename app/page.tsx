import { Hero } from "@/components/hero";
import { InstagramBand } from "@/components/instagram-band";
import { Perks } from "@/components/perks";
import { SiteFooter } from "@/components/site-footer";
import { Story } from "@/components/story";
import { TeaserGrid } from "@/components/teaser-grid";

export default function HomePage() {
  return (
    <>
      <main id="main">
        <Hero />
        <TeaserGrid />
        <Story />
        <Perks />
        <InstagramBand />
      </main>
      <SiteFooter />
    </>
  );
}
