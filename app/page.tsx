import { Opening } from "@/components/sections/Opening";
import { Hero } from "@/components/hero/Hero";
import { Journey } from "@/components/sections/Journey";
import { ExpertiseOverview, WhyUs } from "@/components/sections/home/HomeSections";

export default function Home() {
  return (
    <>
      <Opening />
      <main>
        <Hero />
        <Journey />
        <ExpertiseOverview />
        <WhyUs />
      </main>
    </>
  );
}
