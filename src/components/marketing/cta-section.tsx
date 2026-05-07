import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Users, TrendingUp, MapPin } from "lucide-react";

const stats = [
  { icon: Users, value: "500+", label: "Brokers" },
  { icon: TrendingUp, value: "10k+", label: "Leads Managed" },
  { icon: MapPin, value: "50+", label: "Cities" },
];

export function CTASection() {
  return (
    <section className="relative overflow-hidden py-20 md:py-28">
      {/* Gradient background */}
      <div className="absolute inset-0 -z-10 bg-gradient-cta" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.15),transparent_50%)]" />

      {/* Floating decorative shapes */}
      <div
        className="absolute top-10 left-[10%] h-32 w-32 rounded-full border border-white/10 animate-float"
        style={{ animationDelay: "0s" }}
      />
      <div
        className="absolute bottom-10 right-[15%] h-24 w-24 rounded-full border border-white/10 animate-float"
        style={{ animationDelay: "3s" }}
      />
      <div
        className="absolute top-1/2 right-[5%] h-16 w-16 rounded-full bg-white/5 animate-float"
        style={{ animationDelay: "1.5s" }}
      />

      <div className="container relative px-4 text-center">
        <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl lg:text-5xl">
          Ready to grow your brokerage?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-primary-foreground/80">
          Join hundreds of property brokers who trust BrokerHub to manage their
          business.
        </p>

        <div className="mt-10">
          <Button
            size="lg"
            variant="secondary"
            className="h-12 px-8 text-base font-semibold shadow-elevated group"
            asChild
          >
            <Link href="/signup">
              Start Free Trial
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>
        <p className="mt-4 text-sm text-primary-foreground/60">
          No credit card required
        </p>

        {/* Stats row */}
        <div className="mx-auto mt-14 flex max-w-lg flex-wrap items-center justify-center gap-8 md:gap-12">
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-center gap-2.5">
              <stat.icon className="h-5 w-5 text-primary-foreground/60" />
              <div className="text-left">
                <p className="text-xl font-bold text-primary-foreground">
                  {stat.value}
                </p>
                <p className="text-xs text-primary-foreground/60">
                  {stat.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
