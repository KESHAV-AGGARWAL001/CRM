import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | BrokerHub",
  description: "Privacy Policy for BrokerHub — how we collect, use, and protect your data.",
};

export default function PrivacyPage() {
  return (
    <div className="container max-w-3xl py-16">
      <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: May 7, 2026</p>

      <div className="prose prose-slate dark:prose-invert mt-8 max-w-none space-y-8">
        <section>
          <h2 className="text-xl font-semibold">1. Introduction</h2>
          <p>
            BrokerHub Technologies Private Limited (&quot;BrokerHub&quot;, &quot;we&quot;, &quot;us&quot;) is committed to protecting your
            privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your
            information when you use our property CRM platform.
          </p>
          <p>
            This policy is compliant with the Information Technology Act, 2000 (India), the Information
            Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or
            Information) Rules, 2011, and the General Data Protection Regulation (GDPR) where applicable.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">2. Information We Collect</h2>
          <h3 className="text-lg font-medium">2.1 Information You Provide</h3>
          <ul className="list-disc space-y-1 pl-6">
            <li>Account information: name, email address, phone number</li>
            <li>Organization details: company name, logo, branding preferences</li>
            <li>Lead data: names, contact details, property preferences, budgets</li>
            <li>Property listings: addresses, pricing, descriptions, images</li>
            <li>Documents: files you upload to the platform</li>
            <li>Payment information: processed securely through Razorpay (we do not store card details)</li>
          </ul>

          <h3 className="mt-4 text-lg font-medium">2.2 Information Collected Automatically</h3>
          <ul className="list-disc space-y-1 pl-6">
            <li>Device and browser information</li>
            <li>IP address and approximate location</li>
            <li>Usage patterns and feature interactions</li>
            <li>Cookies and similar tracking technologies</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold">3. How We Use Your Information</h2>
          <p>We process your data for the following purposes:</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Providing and maintaining the CRM platform</li>
            <li>Managing your account and organization</li>
            <li>Processing subscription payments through Razorpay</li>
            <li>Sending transactional emails via Resend (invitation links, notifications)</li>
            <li>Improving the Service through anonymized usage analytics</li>
            <li>Ensuring security and preventing fraud</li>
            <li>Complying with legal obligations</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold">4. Data Storage and Security</h2>
          <p>
            Your data is stored on Supabase infrastructure (backed by Amazon Web Services) with servers
            that may be located outside India. Data is encrypted in transit (TLS 1.2+) and at rest.
            We implement Row Level Security (RLS) policies to ensure strict data isolation between
            organizations.
          </p>
          <p>
            We employ reasonable security practices and procedures as required under Section 43A of the
            Information Technology Act, 2000, including access controls, encryption, and regular
            security assessments.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">5. Third-Party Services</h2>
          <p>We share data with the following third-party services as necessary:</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>
              <strong>Supabase</strong> — Database hosting, authentication, and file storage
            </li>
            <li>
              <strong>Razorpay</strong> — Payment processing (subject to Razorpay&apos;s privacy policy)
            </li>
            <li>
              <strong>Resend</strong> — Transactional email delivery
            </li>
            <li>
              <strong>Vercel</strong> — Application hosting and CDN
            </li>
          </ul>
          <p>
            We do not sell your personal data to any third party. Data shared with these services
            is limited to what is necessary for their function.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">6. Your Rights</h2>
          <p>Under applicable data protection laws, you have the right to:</p>
          <ul className="list-disc space-y-1 pl-6">
            <li><strong>Access</strong> — Request a copy of the personal data we hold about you</li>
            <li><strong>Rectification</strong> — Request correction of inaccurate data</li>
            <li><strong>Erasure</strong> — Request deletion of your personal data</li>
            <li><strong>Data Portability</strong> — Export your data in a machine-readable format</li>
            <li><strong>Withdraw Consent</strong> — Withdraw consent for data processing at any time</li>
            <li><strong>Object</strong> — Object to processing of your personal data</li>
          </ul>
          <p>
            To exercise these rights, use the data export and account deletion features in your
            account settings, or contact us at the email below.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">7. Cookies</h2>
          <p>
            We use essential cookies for authentication and session management. We may use analytics
            cookies with your consent. You can manage cookie preferences through your browser settings
            or our cookie consent banner.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">8. Data Retention</h2>
          <p>
            We retain your data for as long as your account is active. Upon account deletion, personal
            data is anonymized within 30 days. Anonymized and aggregated data may be retained for
            analytics purposes. Financial records are retained as required by Indian tax law.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">9. Children&apos;s Privacy</h2>
          <p>
            BrokerHub is not intended for use by individuals under 18 years of age. We do not
            knowingly collect personal data from minors.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">10. Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. We will notify you of material
            changes via email or in-app notification at least 15 days in advance.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">11. Grievance Officer</h2>
          <p>
            In accordance with the Information Technology Act, 2000, the name and contact details
            of the Grievance Officer are:
          </p>
          <p className="mt-2">
            <strong>Grievance Officer</strong>
            <br />
            BrokerHub Technologies Private Limited
            <br />
            Email:{" "}
            <a href="mailto:grievance@brokerhub.app" className="text-primary underline">
              grievance@brokerhub.app
            </a>
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">12. Contact</h2>
          <p>
            For privacy-related questions, contact us at{" "}
            <a href="mailto:privacy@brokerhub.app" className="text-primary underline">
              privacy@brokerhub.app
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
