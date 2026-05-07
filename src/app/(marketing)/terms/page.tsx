import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | BrokerHub",
  description: "Terms of Service for BrokerHub — India's leading property CRM for brokerages.",
};

export default function TermsPage() {
  return (
    <div className="container max-w-3xl py-16">
      <h1 className="text-3xl font-bold tracking-tight">Terms of Service</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: May 7, 2026</p>

      <div className="prose prose-slate dark:prose-invert mt-8 max-w-none space-y-8">
        <section>
          <h2 className="text-xl font-semibold">1. Acceptance of Terms</h2>
          <p>
            By accessing or using BrokerHub (&quot;the Service&quot;), operated by BrokerHub Technologies Private Limited
            (&quot;Company&quot;, &quot;we&quot;, &quot;us&quot;), you agree to be bound by these Terms of Service. If you do not agree
            to these terms, do not use the Service.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">2. Description of Service</h2>
          <p>
            BrokerHub is a multi-tenant Software-as-a-Service (SaaS) customer relationship management platform
            designed for Indian property brokerages. The Service includes lead management, property listings,
            agent management, commission tracking, document management, and reporting features.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">3. Registration and Accounts</h2>
          <p>
            To use BrokerHub, you must create an account and an organization. You are responsible for maintaining
            the confidentiality of your login credentials. Each organization operates as an isolated tenant with
            its own data. You must not share your account credentials with unauthorized individuals.
          </p>
          <p>
            You agree to provide accurate, current, and complete information during registration and to update
            such information to keep it accurate.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">4. Multi-Tenancy and Data Isolation</h2>
          <p>
            Each organization on BrokerHub operates in a separate tenant environment. Data belonging to one
            organization is not accessible to other organizations. Organization owners are responsible for
            managing their team members and access permissions.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">5. Subscription Plans and Payment</h2>
          <p>
            BrokerHub offers multiple subscription tiers: Free, Professional, and Enterprise. Each plan has
            specific limits on agents, leads, and features. Paid subscriptions are billed monthly in Indian
            Rupees (INR) through Razorpay, our payment processing partner.
          </p>
          <p>
            New accounts receive a 14-day free trial of the Professional plan. After the trial period, you
            must select a paid plan to continue using premium features. Razorpay&apos;s terms of service apply
            to all payment transactions.
          </p>
          <p>
            Refunds are handled on a case-by-case basis. Contact support within 7 days of billing for
            refund requests.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">6. Acceptable Use</h2>
          <p>You agree not to:</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Use the Service for any unlawful purpose or in violation of applicable laws</li>
            <li>Attempt to access data belonging to other organizations</li>
            <li>Circumvent rate limits or security measures</li>
            <li>Upload malicious content, malware, or harmful files</li>
            <li>Scrape, data mine, or reverse-engineer any part of the Service</li>
            <li>Resell or redistribute the Service without written authorization</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold">7. Data Processing and Storage</h2>
          <p>
            Your data is stored on cloud infrastructure provided by Supabase (backed by AWS).
            We process your data solely for providing the Service. Our Privacy Policy details
            how we collect, process, and protect your information.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">8. Intellectual Property</h2>
          <p>
            The Service, including its design, code, trademarks, and content, is the intellectual
            property of BrokerHub Technologies Private Limited. You retain ownership of data you
            input into the system. You grant us a limited license to process your data as needed
            to provide the Service.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">9. Limitation of Liability</h2>
          <p>
            To the maximum extent permitted by applicable law, BrokerHub shall not be liable for
            any indirect, incidental, special, consequential, or punitive damages, or any loss of
            profits or revenues, whether incurred directly or indirectly. Our total liability for
            any claim shall not exceed the amount you paid for the Service in the 12 months
            preceding the claim.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">10. Termination</h2>
          <p>
            You may terminate your account at any time by contacting support or using the account
            deletion feature. We may suspend or terminate your access for violation of these terms
            with reasonable notice. Upon termination, your data will be retained for 30 days, after
            which it may be permanently deleted.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">11. Governing Law and Jurisdiction</h2>
          <p>
            These Terms are governed by the laws of India. Any disputes arising under these Terms
            shall be subject to the exclusive jurisdiction of the courts in New Delhi, India. This
            agreement is compliant with the Information Technology Act, 2000, and related rules.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">12. Changes to Terms</h2>
          <p>
            We reserve the right to modify these Terms at any time. We will notify registered users
            of material changes via email or in-app notification at least 15 days before the changes
            take effect. Continued use of the Service after changes constitutes acceptance.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold">13. Contact</h2>
          <p>
            For questions about these Terms, contact us at{" "}
            <a href="mailto:legal@brokerhub.app" className="text-primary underline">
              legal@brokerhub.app
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
