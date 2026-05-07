import { Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const testimonials = [
  {
    quote:
      "BrokerHub transformed how we manage our leads. We've increased our conversion rate by 40% in just 3 months.",
    name: "Rajesh Kumar",
    title: "Director",
    company: "Kumar Properties",
    city: "Mumbai",
    accentColor: "var(--feature-blue)",
  },
  {
    quote:
      "The round-robin assignment ensures fair lead distribution. My agents love the Kanban board.",
    name: "Priya Sharma",
    title: "Managing Partner",
    company: "Sharma Realtors",
    city: "Delhi",
    accentColor: "var(--feature-purple)",
  },
  {
    quote:
      "Finally a CRM that understands Indian real estate. The commission tracking alone saves us hours every week.",
    name: "Amit Patel",
    title: "CEO",
    company: "Patel & Associates",
    city: "Bangalore",
    accentColor: "var(--feature-green)",
  },
];

export function Testimonials() {
  return (
    <section className="py-20 md:py-28">
      <div className="container px-4">
        <div className="mx-auto max-w-2xl text-center">
          <span className="mb-4 inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            Testimonials
          </span>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Trusted by brokers across India
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            See what property professionals say about BrokerHub
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-6xl gap-8 md:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <Card
              key={testimonial.name}
              className="relative overflow-hidden transition-all duration-300 hover:shadow-soft hover:-translate-y-1 opacity-0 animate-fade-in-up"
              style={{ animationDelay: `${index * 0.15}s` }}
            >
              {/* Accent border */}
              <div
                className="absolute left-0 top-0 bottom-0 w-1 rounded-l"
                style={{ background: `hsl(${testimonial.accentColor})` }}
              />
              <CardContent className="p-6 pl-7 pt-8">
                {/* Star rating */}
                <div className="mb-4 flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>

                <blockquote className="text-sm leading-relaxed text-foreground">
                  &ldquo;{testimonial.quote}&rdquo;
                </blockquote>

                <div className="mt-6 flex items-center gap-3 border-t pt-4">
                  {/* Avatar placeholder */}
                  <span
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white"
                    style={{ background: `hsl(${testimonial.accentColor})` }}
                  >
                    {testimonial.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{testimonial.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {testimonial.title}, {testimonial.company},{" "}
                      {testimonial.city}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
