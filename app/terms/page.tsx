import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service - LuminaFrame'
};

export default function TermsPage() {
  return (
    <section className="prose prose-invert mx-auto w-full max-w-4xl px-6 py-24">
      <h1>Terms of Service</h1>
      <p>
        By using LuminaFrame, you agree to our acceptable use policy and certify that you own or have permission to process all
        uploaded assets. Generated images may be used commercially by the account owner.
      </p>
      <h2>Subscriptions</h2>
      <p>
        Subscriptions renew monthly until canceled. Cancel anytime from the billing portal. Credits are non-transferable and
        expire at the end of each billing cycle.
      </p>
      <h2>Intellectual Property</h2>
      <p>
        Prompts and uploaded assets remain yours. LuminaFrame retains a limited license to process assets solely to deliver the
        service.
      </p>
      <h2>Liability</h2>
      <p>
        LuminaFrame is provided as-is without warranties. We are not liable for indirect damages arising from service use.
      </p>
      <h2>Contact</h2>
      <p>Email legal@luminaframe.ai for any legal inquiries.</p>
    </section>
  );
}
