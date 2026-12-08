export const metadata = { title: "Privacy Policy — EZWebsite" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 prose-tutorial">
      <h1>Privacy Policy</h1>
      <p className="text-sm text-slate-500">Last updated: {new Date().toLocaleDateString()}</p>

      <h2>What we collect</h2>
      <ul>
        <li>Account details: your name and email.</li>
        <li>Project briefs and messages you send us.</li>
        <li>Payment status (we do not store full card details; payments are handled by our processor).</li>
      </ul>

      <h2>How we use it</h2>
      <p>
        We use your information to build your website, communicate about your project, process payments,
        and provide hosting if you choose it. Brief details may be sent to our AI provider to generate
        drafts.
      </p>

      <h2>Sharing</h2>
      <p>
        We share data only with the service providers needed to run EZWebsite (our AI provider, payment
        processor, and hosting infrastructure). We do not sell your data.
      </p>

      <h2>Your choices</h2>
      <p>
        You can request deletion of your account and associated projects at any time by contacting us.
      </p>

      <p className="text-sm text-slate-500">
        This is a template for a demo product and not legal advice.
      </p>
    </div>
  );
}
