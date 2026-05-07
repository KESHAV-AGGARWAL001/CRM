import { Shield, Lock, Server, Eye, FileCheck, Globe } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "Security | BrokerHub",
  description: "Learn about BrokerHub's security practices and data protection measures.",
};

const sections = [
  {
    icon: Server,
    title: "Infrastructure",
    items: [
      "Hosted on Supabase (AWS infrastructure) with SOC 2 Type II compliance",
      "Data stored in encrypted databases with automatic backups",
      "DDoS protection and network-level security via cloud providers",
      "99.9% uptime SLA",
    ],
  },
  {
    icon: Lock,
    title: "Encryption",
    items: [
      "TLS 1.3 encryption for all data in transit",
      "AES-256 encryption for data at rest",
      "Secure password hashing using bcrypt",
      "CSRF protection with double-submit cookie pattern",
    ],
  },
  {
    icon: Eye,
    title: "Authentication & Access",
    items: [
      "Row Level Security (RLS) enforced at the database level",
      "Role-based access control (Owner, Admin, Agent)",
      "Multi-factor authentication (TOTP) support",
      "Session management with secure HTTP-only cookies",
      "Rate limiting on all API endpoints",
    ],
  },
  {
    icon: FileCheck,
    title: "Compliance",
    items: [
      "Compliant with Information Technology Act, 2000 (India)",
      "SPDI Rules compliance for sensitive personal data",
      "GDPR-aligned data handling practices",
      "Right to data export and account deletion",
      "Transparent privacy policy and terms of service",
    ],
  },
  {
    icon: Globe,
    title: "Security Headers",
    items: [
      "Content Security Policy (CSP) to prevent XSS",
      "Strict-Transport-Security (HSTS) with preload",
      "X-Frame-Options DENY to prevent clickjacking",
      "X-Content-Type-Options nosniff",
      "Referrer-Policy strict-origin-when-cross-origin",
      "Permissions-Policy restricting device access",
    ],
  },
  {
    icon: Shield,
    title: "Application Security",
    items: [
      "Input validation and sanitization on all user inputs",
      "SQL injection prevention via parameterized queries (Supabase)",
      "Regular dependency auditing via npm audit",
      "Automated CI/CD pipeline with linting and type checking",
      "Multi-tenant data isolation with organization-scoped queries",
    ],
  },
];

export default function SecurityPage() {
  return (
    <div className="container max-w-4xl py-16 md:py-24">
      <div className="text-center mb-12">
        <div className="flex justify-center mb-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary">
            <Shield className="h-7 w-7 text-primary-foreground" />
          </div>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Security at BrokerHub</h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          We take the security of your data seriously. Here&apos;s how we protect your
          information and ensure your business data stays safe.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {sections.map((section) => (
          <Card key={section.title}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <section.icon className="h-5 w-5 text-primary" />
                {section.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {section.items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-12 text-center">
        <p className="text-sm text-muted-foreground">
          Have a security concern? Contact us at{" "}
          <a href="mailto:security@brokerhub.app" className="text-primary hover:underline">
            security@brokerhub.app
          </a>
        </p>
      </div>
    </div>
  );
}
