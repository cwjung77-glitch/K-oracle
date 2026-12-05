import React from 'react';
import Link from 'next/link';

export const metadata = {
  title: 'Terms of Service & Refund Policy',
  alternates: { canonical: '/terms' },
};

export default function TermsofServicePage() {
  return (
    <div className="min-h-screen bg-black text-zinc-300 font-sans p-8 md:p-16">
      <div className="max-w-3xl mx-auto">
        <Link href="/" className="text-zinc-500 hover:text-white mb-8 inline-block transition-colors">&larr; Back to Home</Link>
        <h1 className="text-4xl font-black text-white mb-8">Terms of Service &amp; Refund Policy</h1>
        <div className="prose prose-invert prose-zinc max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-bold text-white mt-8 mb-3">1. Service Nature (AI-Generated Digital Report)</h2>
            <p className="leading-relaxed">
              K-Oracle (<strong>www.thekoracle.com</strong>) provides <strong>automated, AI-generated digital entertainment reports</strong> (Korean Four Pillars / Saju astrology charts, K-Pop compatibility readings, and 12-season personal color styling guides) delivered immediately upon checkout. K-Oracle does not provide live human counseling, fortune-telling consultations, or professional advisory services.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mt-8 mb-3">2. One-Time Payment &amp; Delivery</h2>
            <p className="leading-relaxed">
              All paid reports are billed as <strong>one-time per-report purchases</strong> via our official Merchant of Record, <strong>Gumroad</strong>. There are no recurring subscriptions or hidden auto-renewals. Upon completed payment, digital access is unlocked immediately on the web and downloadable as a PDF report.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mt-8 mb-3">3. Refund &amp; Support Policy</h2>
            <p className="leading-relaxed">
              Because each report is a personalized digital product generated and unlocked immediately after payment, standard refunds are not applicable once the full report has been viewed or downloaded. However, if you experience a <strong>technical error, duplicate charge, or failed report generation</strong>, please contact our human support team directly at <a href="mailto:koraclesupport@gmail.com" className="text-yellow-400 underline">koraclesupport@gmail.com</a> within 7 days of purchase with your Gumroad receipt email. We resolve all verified technical or billing issues within 24–48 hours.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mt-8 mb-3">4. Entertainment Disclaimer</h2>
            <p className="leading-relaxed">
              All Saju astrology interpretations, compatibility scores, and personal color guides are strictly for cultural entertainment and self-reflection purposes only. They do not constitute medical, legal, psychological, or financial investment advice.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mt-8 mb-3">5. Intellectual Property</h2>
            <p className="leading-relaxed">
              All site content, visual layouts, Manseryeok formatting, and branding are the property of K-Oracle and protected by applicable copyright laws.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
