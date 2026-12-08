export const metadata = { title: "Terms of Service — EZWebsite" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 prose-tutorial">
      <h1>Terms of Service</h1>
      <p className="text-sm text-slate-500">Last updated: {new Date().toLocaleDateString()}</p>

      <h2>1. What we do</h2>
      <p>
        EZWebsite builds websites on request using a combination of AI generation and human refinement.
        You submit a brief, we produce a draft, and we collaborate with you until you approve it.
      </p>

      <h2>2. No payment until approval</h2>
      <p>
        Submitting a request and previewing drafts is free. You are only charged the one-time build
        fee if you choose to pay and receive the finished website. If you decline the quote, you owe
        nothing and do not receive the deliverables.
      </p>

      <h2>3. Pricing</h2>
      <p>
        The one-time build price is quoted based on the time spent and complexity of your project. The
        price is shown to you before any payment. Optional managed hosting is billed as a recurring
        subscription (monthly or yearly) until canceled.
      </p>

      <h2>4. Ownership & license</h2>
      <p>
        Once you have paid the build fee in full, you own the delivered website files and may use them
        freely. Until payment, all drafts remain the property of EZWebsite.
      </p>

      <h2>5. Hosting</h2>
      <p>
        If you choose managed hosting, we host your site on a subdomain we provide. Hosting renews
        automatically until you cancel. Canceling stops future charges; your site is taken offline at
        the end of the paid period. You may always download your files and host them elsewhere.
      </p>

      <h2>6. Revisions</h2>
      <p>
        We aim to get your site right. Reasonable revision rounds are part of the build. Substantial
        changes of scope may affect the quoted price, which we will always communicate before billing.
      </p>

      <h2>7. Refunds</h2>
      <p>
        Because deliverables are unlocked at payment, build fees are generally non-refundable. Hosting
        can be canceled anytime to stop future charges.
      </p>

      <h2>8. Acceptable use</h2>
      <p>
        You agree not to request or host illegal content, spam, or material that infringes others&apos;
        rights. We may decline or remove projects that violate this.
      </p>

      <p className="text-sm text-slate-500">
        This is a template for a demo product and not legal advice. Have a lawyer review terms before
        operating commercially.
      </p>
    </div>
  );
}
