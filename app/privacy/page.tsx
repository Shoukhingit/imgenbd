import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy - LuminaFrame'
};

export default function PrivacyPage() {
  return (
    <section className="prose prose-invert mx-auto w-full max-w-4xl px-6 py-24">
      <h1>Privacy Policy</h1>
      <p>
        We collect minimal personal information required to create your account, process payments, and provide AI generation
        services. Uploaded assets are processed securely via Cloudinary and retained for 30 days for download convenience. You
        may request deletion at any time by contacting support.
      </p>
      <h2>Data Storage</h2>
      <p>
        All billing data is handled by Stripe. We do not store payment details. Application data resides in a managed PostgreSQL
        database with encryption at rest.
      </p>
      <h2>Analytics</h2>
      <p>We use aggregated analytics to improve template quality and user experience. Individual prompts remain private.</p>
      <h2>Contact</h2>
      <p>Email privacy@luminaframe.ai for any questions or requests related to privacy and data handling.</p>
    </section>
  );
}
