import Anthropic from "@anthropic-ai/sdk";

// AI generation for EZWebsite, with pluggable providers.
//
// Provider is selected by AI_PROVIDER:
//   - "auto" (default): Anthropic if ANTHROPIC_API_KEY, else OpenRouter if
//     OPENROUTER_API_KEY, else "stub".
//   - "anthropic" | "claude": Claude via the Anthropic SDK.
//   - "openrouter": any OpenRouter model (OpenAI-compatible) — great for FREE models
//     while testing, e.g. OPENROUTER_MODEL="meta-llama/llama-3.3-70b-instruct:free".
//   - "stub": deterministic, realistic mock output. Free and offline.
//
// The team always edits the result by hand before the customer is charged, so the
// generated draft only needs to be a strong starting point.

export type Brief = {
  businessName: string;
  industry: string;
  goal: string;
  pages: string;
  styleNotes: string;
  contactInfo: string;
  extraNotes?: string;
};

export type AiProvider = "anthropic" | "openrouter" | "stub";

const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-4-8";
const OPENROUTER_MODEL =
  process.env.OPENROUTER_MODEL || "meta-llama/llama-3.3-70b-instruct:free";
const MAX_TOKENS = Number(process.env.AI_MAX_TOKENS || 8000);

export function resolveProvider(): AiProvider {
  const p = (process.env.AI_PROVIDER || "auto").toLowerCase();
  if (p === "anthropic" || p === "claude") {
    return process.env.ANTHROPIC_API_KEY ? "anthropic" : "stub";
  }
  if (p === "openrouter") {
    return process.env.OPENROUTER_API_KEY ? "openrouter" : "stub";
  }
  if (p === "stub") return "stub";
  // auto
  if (process.env.ANTHROPIC_API_KEY) return "anthropic";
  if (process.env.OPENROUTER_API_KEY) return "openrouter";
  return "stub";
}

export function aiStatus(): { provider: AiProvider; model: string; live: boolean; label: string } {
  const provider = resolveProvider();
  if (provider === "anthropic")
    return { provider, model: ANTHROPIC_MODEL, live: true, label: `Claude (${ANTHROPIC_MODEL})` };
  if (provider === "openrouter")
    return { provider, model: OPENROUTER_MODEL, live: true, label: `OpenRouter (${OPENROUTER_MODEL})` };
  return { provider, model: "stub", live: false, label: "Stub mode (no API key)" };
}

export function isLive(): boolean {
  return resolveProvider() !== "stub";
}

// ---------------------------------------------------------------------------
// Unified chat call that dispatches to the active provider.
// ---------------------------------------------------------------------------
async function chat(system: string, user: string, maxTokens = MAX_TOKENS): Promise<string> {
  const provider = resolveProvider();
  if (provider === "anthropic") return chatAnthropic(system, user, maxTokens);
  if (provider === "openrouter") return chatOpenRouter(system, user, maxTokens);
  throw new Error("chat() called in stub mode");
}

async function chatAnthropic(system: string, user: string, maxTokens: number): Promise<string> {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });
  const resp = await client.messages.create({
    model: ANTHROPIC_MODEL,
    max_tokens: maxTokens,
    system,
    messages: [{ role: "user", content: user }],
  });
  return resp.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");
}

async function chatOpenRouter(system: string, user: string, maxTokens: number): Promise<string> {
  const resp = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "X-Title": "EZWebsite",
    },
    body: JSON.stringify({
      model: OPENROUTER_MODEL,
      max_tokens: maxTokens,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const msg = data?.error?.message || `${resp.status} ${resp.statusText}`;
    throw new Error(`OpenRouter error: ${msg}`);
  }
  return data?.choices?.[0]?.message?.content ?? "";
}

// ---------------------------------------------------------------------------
// Prompts
// ---------------------------------------------------------------------------
const SITE_SYSTEM = `You are EZWebsite's senior front-end designer.
You produce a single, complete, self-contained HTML5 document for a small-business website.
Rules:
- Return ONLY the HTML document, starting with <!DOCTYPE html>. No markdown fences, no commentary.
- All CSS must be inline in a <style> tag in the <head>. No external stylesheets or frameworks.
- Use only inline <script> if any JS is needed; no external scripts or network requests.
- Make it modern, responsive, and accessible. Use a cohesive color palette derived from the brief.
- Include the requested pages as in-page sections with a sticky nav that scrolls to them.
- Use realistic placeholder copy tailored to the business; never use lorem ipsum.
- Put the provided contact info in a clearly labeled contact section/footer.`;

const TUTORIAL_SYSTEM = `You are EZWebsite's onboarding specialist.
Write a friendly, non-technical setup tutorial in GitHub-flavored Markdown for a customer who just
bought a website. Cover: what they received, how to view/edit the HTML file, how to put it online
(both self-hosting and choosing EZWebsite managed hosting), how to point a custom domain, and where
to get help. Keep it concise and skimmable with headings, numbered steps, and short paragraphs.
Return ONLY the markdown.`;

function briefToPrompt(b: Brief): string {
  return [
    `Business name: ${b.businessName}`,
    `Industry: ${b.industry}`,
    `Primary goal of the site: ${b.goal}`,
    `Desired pages/sections: ${b.pages}`,
    `Style notes (colors / vibe / references): ${b.styleNotes}`,
    `Contact info to display: ${b.contactInfo}`,
    b.extraNotes ? `Extra notes: ${b.extraNotes}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

// ---------------------------------------------------------------------------
// Public generation API
// ---------------------------------------------------------------------------
export async function generateWebsite(
  brief: Brief,
  changeRequest?: string
): Promise<{ html: string; notes: string }> {
  const status = aiStatus();
  if (status.provider === "stub") {
    return { html: stubWebsite(brief, changeRequest), notes: "Generated in STUB mode (no API key)." };
  }
  const userPrompt = changeRequest
    ? `Here is an existing website brief:\n\n${briefToPrompt(brief)}\n\nThe customer has asked for these changes — rebuild the full site incorporating them:\n${changeRequest}`
    : `Build a website for this brief:\n\n${briefToPrompt(brief)}`;
  const raw = await chat(SITE_SYSTEM, userPrompt);
  return { html: extractHtml(raw), notes: `Generated with ${status.label}.` };
}

export async function generateTutorial(brief: Brief, subdomain?: string): Promise<string> {
  const status = aiStatus();
  if (status.provider === "stub") return stubTutorial(brief, subdomain);
  const hostingLine = subdomain
    ? `This customer chose EZWebsite managed hosting at https://${subdomain}.${process.env.HOSTING_BASE_DOMAIN || "ezwebsite.app"}.`
    : `This customer self-hosts (no managed hosting chosen).`;
  return (
    await chat(
      TUTORIAL_SYSTEM,
      `Write the setup tutorial for "${brief.businessName}" (${brief.industry}).\n${hostingLine}`,
      4000
    )
  ).trim();
}

// Pull a clean HTML document out of a model response that may include code fences
// or a little chatter (common with smaller free models).
function extractHtml(raw: string): string {
  let s = raw.trim();
  const fence = /```(?:html)?\s*([\s\S]*?)```/i.exec(s);
  if (fence) s = fence[1].trim();
  const idx = s.search(/<!DOCTYPE html>|<html[\s>]/i);
  if (idx > 0) s = s.slice(idx);
  return s.trim();
}

// ---------------------------------------------------------------------------
// STUB output — realistic enough to demo the whole flow without an API key.
// ---------------------------------------------------------------------------

function stubWebsite(b: Brief, changeRequest?: string): string {
  const sections = b.pages
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  const nav = sections.map((s) => `<a href="#${slug(s)}">${escapeHtml(s)}</a>`).join("");
  const changeBanner = changeRequest
    ? `<div style="background:#fef3c7;color:#92400e;padding:.6rem 1rem;text-align:center;font-size:.9rem">Updated per your request: ${escapeHtml(
        changeRequest
      )}</div>`
    : "";
  const blocks = sections
    .map(
      (s) => `
    <section id="${slug(s)}">
      <h2>${escapeHtml(s)}</h2>
      <p>Welcome to the ${escapeHtml(s.toLowerCase())} section of ${escapeHtml(
        b.businessName
      )}. We help ${escapeHtml(b.industry.toLowerCase())} clients ${escapeHtml(
        b.goal.toLowerCase()
      )}. This draft was created by EZWebsite and is ready for your feedback.</p>
    </section>`
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(b.businessName)}</title>
<style>
  :root { --brand:#1e60f1; --ink:#10131a; --muted:#5b6472; --bg:#f7f9fc; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif; color:var(--ink); background:var(--bg); line-height:1.6; }
  header { position:sticky; top:0; background:#fff; border-bottom:1px solid #e6eaf0; z-index:10; }
  nav { display:flex; gap:1rem; align-items:center; max-width:1000px; margin:0 auto; padding:1rem; flex-wrap:wrap; }
  nav .logo { font-weight:800; color:var(--brand); margin-right:auto; font-size:1.15rem; }
  nav a { color:var(--muted); text-decoration:none; font-weight:600; }
  nav a:hover { color:var(--brand); }
  .hero { background:linear-gradient(135deg,var(--brand),#19388d); color:#fff; padding:5rem 1rem; text-align:center; }
  .hero h1 { font-size:2.6rem; margin:0 0 .5rem; }
  .hero p { font-size:1.2rem; opacity:.92; max-width:620px; margin:0 auto 1.5rem; }
  .btn { display:inline-block; background:#fff; color:var(--brand); padding:.8rem 1.6rem; border-radius:999px; font-weight:700; text-decoration:none; }
  main { max-width:1000px; margin:0 auto; padding:1rem; }
  section { padding:3rem 1rem; border-bottom:1px solid #e6eaf0; }
  section h2 { color:var(--brand); }
  footer { background:var(--ink); color:#cdd6e4; padding:2.5rem 1rem; text-align:center; }
  footer a { color:#fff; }
</style>
</head>
<body>
${changeBanner}
<header>
  <nav>
    <span class="logo">${escapeHtml(b.businessName)}</span>
    ${nav}
    <a href="#contact" class="logo" style="color:var(--brand)">Contact</a>
  </nav>
</header>
<div class="hero">
  <h1>${escapeHtml(b.businessName)}</h1>
  <p>${escapeHtml(b.goal)}</p>
  <a class="btn" href="#contact">Get in touch</a>
</div>
<main>
${blocks}
  <section id="contact">
    <h2>Contact</h2>
    <p>${escapeHtml(b.contactInfo)}</p>
    <p style="color:var(--muted)">Style direction: ${escapeHtml(b.styleNotes)}</p>
  </section>
</main>
<footer>
  <p>&copy; ${new Date().getFullYear()} ${escapeHtml(b.businessName)} — built with EZWebsite.</p>
</footer>
</body>
</html>`;
}

function stubTutorial(b: Brief, subdomain?: string): string {
  const base = process.env.HOSTING_BASE_DOMAIN || "ezwebsite.app";
  const hosted = subdomain
    ? `Your site is live with EZWebsite managed hosting at **https://${subdomain}.${base}**. We handle servers, SSL, and uptime — you don't need to do anything to keep it online.`
    : `You chose to host the site yourself. The steps below show the easiest options.`;
  return `# Setting up your ${b.businessName} website

Congratulations — your website is ready! Here's everything you need to get it live.

## 1. What you received
- \`index.html\` — your complete website in a single file (no extra files needed).
- This tutorial.

## 2. Preview it on your computer
1. Save the \`index.html\` file to your computer.
2. Double-click it — it opens in your web browser exactly as visitors will see it.

## 3. Putting it online
${hosted}

### Self-hosting options
- **Netlify Drop / Vercel:** drag the \`index.html\` file onto their upload page — done in seconds.
- **Your own web host:** upload \`index.html\` to your hosting provider's \`public_html\` folder.

## 4. Using your own domain (e.g. ${slug(b.businessName)}.com)
1. Buy the domain from any registrar (Namecheap, Google Domains, etc.).
2. ${
    subdomain
      ? `Tell us the domain and we'll connect it to your hosted site automatically.`
      : `Point the domain's DNS to wherever you uploaded the file (your host shows you how).`
  }

## 5. Making edits later
Open \`index.html\` in any text editor to tweak text. For bigger changes, just request changes in your
EZWebsite project — we'll quote the work and update your site.

## Need help?
Reply in your EZWebsite project chat any time. We typically respond within one business day.
`;
}

function slug(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
