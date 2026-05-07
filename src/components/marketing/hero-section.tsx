import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Users } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      {/* Multi-layer gradient mesh background */}
      <div className="absolute inset-0 -z-10 bg-gradient-hero" />
      <div className="absolute inset-0 -z-10 bg-grid opacity-40" />

      {/* Floating decorative orbs */}
      <div className="absolute top-20 left-[10%] h-72 w-72 rounded-full bg-[hsl(var(--gradient-end)/0.08)] blur-3xl animate-float" />
      <div
        className="absolute top-40 right-[15%] h-56 w-56 rounded-full bg-[hsl(var(--gradient-accent)/0.08)] blur-3xl animate-float"
        style={{ animationDelay: "2s" }}
      />
      <div
        className="absolute bottom-20 left-[30%] h-40 w-40 rounded-full bg-[hsl(var(--feature-purple)/0.06)] blur-3xl animate-float"
        style={{ animationDelay: "4s" }}
      />

      <div className="container flex flex-col items-center justify-center px-4 py-24 md:py-32 lg:py-40 text-center">
        {/* Trust badge */}
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border bg-background/80 backdrop-blur-sm px-4 py-1.5 text-sm text-muted-foreground animate-fade-in-up">
          <span className="flex -space-x-2">
            {["R", "P", "A", "S"].map((initial, i) => (
              <span
                key={i}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-background bg-primary text-[10px] font-bold text-primary-foreground"
              >
                {initial}
              </span>
            ))}
          </span>
          <span>Trusted by 500+ brokers across India</span>
        </div>

        <h1
          className="max-w-4xl text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl animate-fade-in-up"
          style={{ animationDelay: "0.1s" }}
        >
          The CRM Built for{" "}
          <span className="text-gradient">Indian Property Brokers</span>
        </h1>

        <p
          className="mt-6 max-w-2xl text-lg text-muted-foreground md:text-xl animate-fade-in-up"
          style={{ animationDelay: "0.2s" }}
        >
          Manage leads, track commissions, assign agents, and close deals
          faster &mdash; all in one powerful platform designed for the Indian
          real estate market.
        </p>

        <div
          className="mt-10 flex flex-col gap-4 sm:flex-row animate-fade-in-up"
          style={{ animationDelay: "0.3s" }}
        >
          <Button
            size="lg"
            className="h-12 px-8 text-base shadow-glow animate-pulse-glow"
            asChild
          >
            <Link href="/signup">
              Start Free Trial
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-12 px-8 text-base"
            asChild
          >
            <Link href="#features">See Features</Link>
          </Button>
        </div>

        <div
          className="mt-8 flex items-center gap-6 text-sm text-muted-foreground animate-fade-in-up"
          style={{ animationDelay: "0.4s" }}
        >
          <span className="flex items-center gap-1.5">
            <Users className="h-4 w-4" />
            No credit card required
          </span>
          <span className="h-4 w-px bg-border" />
          <span>Free forever plan available</span>
          <span className="h-4 w-px bg-border hidden sm:block" />
          <span className="hidden sm:block">Setup in 2 minutes</span>
        </div>
      </div>
    </section>
  );
}
