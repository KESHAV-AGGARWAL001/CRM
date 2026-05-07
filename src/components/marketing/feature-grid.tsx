"use client";

import {
  ListTodo,
  Kanban,
  Users,
  DollarSign,
  Home,
  BarChart3,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: ListTodo,
    title: "Lead Management",
    description:
      "Capture, track, and nurture leads through your entire sales pipeline with an 8-stage workflow.",
    colorVar: "--feature-blue",
  },
  {
    icon: Kanban,
    title: "Kanban Board",
    description:
      "Visualize your pipeline with drag-and-drop cards. Move deals through stages with a single gesture.",
    colorVar: "--feature-purple",
  },
  {
    icon: Users,
    title: "Agent Management",
    description:
      "Manage your team, track performance, and auto-assign leads with intelligent round-robin distribution.",
    colorVar: "--feature-green",
  },
  {
    icon: DollarSign,
    title: "Commission Tracking",
    description:
      "Track deal values, calculate commissions automatically, and manage payouts from pending to paid.",
    colorVar: "--feature-amber",
  },
  {
    icon: Home,
    title: "Property Listings",
    description:
      "Maintain a comprehensive property database with detailed listings, photos, and owner information.",
    colorVar: "--feature-rose",
  },
  {
    icon: BarChart3,
    title: "Analytics & Reports",
    description:
      "Real-time dashboards, conversion funnels, agent performance metrics, and exportable reports.",
    colorVar: "--feature-cyan",
  },
];

export function FeatureGrid() {
  return (
    <section id="features" className="relative py-20 md:py-28">
      <div className="container px-4">
        <div className="mx-auto max-w-2xl text-center">
          <span className="mb-4 inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            Features
          </span>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need to grow your brokerage
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            From lead capture to deal closure, BrokerHub has you covered.
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <Card
              key={feature.title}
              className="group relative overflow-hidden border transition-all duration-300 hover:shadow-soft hover:-translate-y-1 opacity-0 animate-fade-in-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardContent className="p-6">
                <div
                  className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl"
                  style={{
                    background: `linear-gradient(135deg, hsl(${`var(${feature.colorVar})`} / 0.15), hsl(${`var(${feature.colorVar})`} / 0.05))`,
                  }}
                >
                  <feature.icon
                    className="h-6 w-6"
                    style={{ color: `hsl(var(${feature.colorVar}))` }}
                  />
                </div>
                <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </CardContent>
              <div
                className="absolute bottom-0 left-0 right-0 h-0.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                  background: `linear-gradient(90deg, hsl(var(${feature.colorVar})), transparent)`,
                }}
              />
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
