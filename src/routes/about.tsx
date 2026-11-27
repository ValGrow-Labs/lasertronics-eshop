import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ArrowChip, ctaAccent } from "@/components/Cta";
import benchImage from "@/assets/hero-3.jpg";
import boardImage from "@/assets/p/robotics-kit.jpg";
import toolkitImage from "@/assets/p/repair-toolkit.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us | LASERTRONICS PVT LTD" },
      {
        name: "description",
        content:
          "LASERTRONICS PVT LTD supplies electronic components, accessories and bench tools to makers, service centres and businesses across Sri Lanka.",
      },
      { property: "og:title", content: "About LASERTRONICS PVT LTD" },
      {
        property: "og:description",
        content: "Colombo-based electronics supplier serving makers and technicians island-wide.",
      },
    ],
  }),
  component: AboutPage,
});

const principles = [
  {
    title: "Genuine stock",
    copy: "Every item on the site is on our shelves in Colombo, at the price you see, in rupees.",
  },
  {
    title: "Advice before you buy",
    copy: "If a part is wrong for your project, our engineers will say so and suggest what will work.",
  },
  {
    title: "Three ways to buy",
    copy: "Order online for island-wide delivery, call to order by phone, or walk in to the store.",
  },
];

function AboutPage() {
  return (
    <SiteLayout>
      <section className="px-4 pt-10 sm:px-6 sm:pt-14">
        <div className="mx-auto max-w-[105rem]">
          <h1 className="animate-rise max-w-[14ch] text-[clamp(2.75rem,7vw,6rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-foreground">
            We started at a repair bench.
          </h1>
          <p
            className="animate-rise mt-8 max-w-[46ch] text-lg leading-relaxed text-muted-foreground sm:text-xl"
            style={{ animationDelay: "120ms" }}
          >
            Today Lasertronics supplies components, accessories and tools to makers, universities, service centres and
            businesses across Sri Lanka.
          </p>
        </div>
      </section>

      <section className="px-3 pt-20 sm:px-6 sm:pt-28">
        <div className="animate-rise mx-auto max-w-[105rem]" style={{ animationDelay: "240ms" }}>
          <div className="rounded-[2.5rem] bg-foreground/[0.035] p-2 ring-1 ring-foreground/[0.05] sm:p-2.5">
            <img
              src={benchImage}
              alt="Electronics repair bench with soldering station, power supply and hand tools"
              width={1600}
              height={900}
              className="aspect-[4/3] w-full rounded-[calc(2.5rem-0.5rem)] object-cover sm:aspect-[21/9] sm:rounded-[calc(2.5rem-0.625rem)]"
            />
          </div>
        </div>
      </section>

      <section className="px-6 pt-20 sm:pt-28">
        <div className="mx-auto max-w-6xl">
          <p className="reveal text-[clamp(2rem,4.4vw,3.5rem)] font-semibold leading-[1.1] tracking-[-0.04em] text-foreground">
            Students building robots, technicians reworking boards every day, companies rolling out sensor networks.{" "}
            <span className="text-foreground/35">They all need the right part, today, at a fair price.</span>
          </p>
        </div>
      </section>

      <section className="px-4 pt-20 sm:px-6 sm:pt-28">
        <div className="mx-auto grid max-w-[105rem] gap-4 lg:grid-cols-12">
          <div className="reveal relative isolate min-h-[26rem] overflow-hidden rounded-[2rem] bg-[#e6e6e6] lg:col-span-7 lg:min-h-[34rem]">
            <img
              src={boardImage}
              alt="Robotics kit with motors, wheels and a controller board"
              loading="lazy"
              className="absolute inset-0 -z-10 size-full object-cover"
            />
          </div>
          <div className="grid gap-4 lg:col-span-5">
            {principles.map((p) => (
              <div key={p.title} className="reveal rounded-[2rem] bg-surface p-8 shadow-soft ring-1 ring-foreground/[0.04] sm:p-10">
                <h2 className="text-2xl font-semibold tracking-tight text-foreground">{p.title}</h2>
                <p className="mt-3 max-w-[38ch] text-[15px] leading-relaxed text-muted-foreground">{p.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pt-20 sm:px-6 sm:pt-28">
        <div className="reveal mx-auto grid max-w-[105rem] items-center gap-12 overflow-hidden rounded-[2.5rem] bg-surface p-8 shadow-soft ring-1 ring-foreground/[0.04] sm:p-14 lg:grid-cols-2">
          <div>
            <h2 className="max-w-[14ch] text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-none tracking-[-0.045em] text-foreground">
              Visit us in Colombo 11.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
              91 1st Cross St, Colombo 00110.
              <br />
              Monday to Saturday, 9 AM to 7 PM.
            </p>
            <Link to="/contact" className={`${ctaAccent} mt-10`}>
              Contact us
              <ArrowChip />
            </Link>
          </div>
          <img
            src={toolkitImage}
            alt="Open repair toolkit case with screwdrivers, pliers and testers"
            loading="lazy"
            className="aspect-square w-full rounded-[1.75rem] object-cover"
          />
        </div>
      </section>
    </SiteLayout>
  );
}
