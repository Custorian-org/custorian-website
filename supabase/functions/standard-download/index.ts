// Gated downloads of the CDSW v1.0 series (custorian.org/cdsw/).
//
// The files sit in a private Storage bucket and are never at a public URL, so crawlers and
// shared links cannot reach them. A reader gives name, location and email (organisation
// optional) and accepts the licence; this function records that in governance_applications
// (body 'CDSW download'), with separate, optional consent to invitations, and returns signed links to every file in the release, each valid
// for 10 minutes. CDSW 2 is not in the manifest: it is released on request (/cdsw/request).
//
// Deploy:  supabase functions deploy standard-download --project-ref trvbspdqonajtsiivxwl --no-verify-jwt
// Publish: upload the final build files to bucket `standard-releases` at the paths below.
//          Until the first file is there, the function answers "not published yet" and records nothing.
import { createClient } from "jsr:@supabase/supabase-js@2";

const BUCKET = "standard-releases";
const RELEASE = "1.0";
const FILES: { key: string; doc: string; format: string; path: string; licence: string }[] = [
  { key: "cdsw1-pdf", doc: "CDSW 1 Standard, version 1.0", format: "PDF", path: "v1.0/CDSW-1-Standard-v1.0.pdf", licence: "CC BY-ND 4.0" },
  { key: "cdsw3-pdf", doc: "CDSW 3 Control set, version 1.0", format: "PDF", path: "v1.0/CDSW-3-Control-set-v1.0.pdf", licence: "CC BY-ND 4.0" },
  { key: "cdsw3-xlsx", doc: "CDSW 3 Control set, version 1.0", format: "XLSX", path: "v1.0/CDSW-3-Control-set-v1.0.xlsx", licence: "CC BY-ND 4.0" },
  { key: "cdsw3-csv", doc: "CDSW 3 Control set, version 1.0", format: "CSV", path: "v1.0/CDSW-3-Control-set-v1.0.csv", licence: "CC BY-ND 4.0" },
  { key: "cdsw3-json", doc: "CDSW 3 Control set, version 1.0", format: "JSON", path: "v1.0/CDSW-3-Control-set-v1.0.json", licence: "CC BY-ND 4.0" },
  { key: "cdsw5-pdf", doc: "CDSW 5 Risk catalogue, version 1.0", format: "PDF", path: "v1.0/CDSW-5-Risk-catalogue-v1.0.pdf", licence: "CC BY-ND 4.0" },
  { key: "cdsw5-xlsx", doc: "CDSW 5 Risk catalogue, version 1.0", format: "XLSX", path: "v1.0/CDSW-5-Risk-catalogue-v1.0.xlsx", licence: "CC BY-ND 4.0" },
  { key: "cdsw5-csv", doc: "CDSW 5 Risk catalogue, version 1.0", format: "CSV", path: "v1.0/CDSW-5-Risk-catalogue-v1.0.csv", licence: "CC BY-ND 4.0" },
  { key: "cdsw5-json", doc: "CDSW 5 Risk catalogue, version 1.0", format: "JSON", path: "v1.0/CDSW-5-Risk-catalogue-v1.0.json", licence: "CC BY-ND 4.0" },
  { key: "overlays-xlsx", doc: "CDSW Regulatory Overlays, EU and UK, version 1.0", format: "XLSX", path: "v1.0/CDSW-Regulatory-Overlays-EU-UK-v1.0.xlsx", licence: "CC BY 4.0" },
  { key: "access-note", doc: "CDSW 2 access note", format: "PDF", path: "v1.0/CDSW-2-access-note-v1.0.pdf", licence: "" },
  { key: "sha256sums", doc: "Checksums for every file", format: "TXT", path: "v1.0/SHA256SUMS.txt", licence: "" },
];
const LINK_SECONDS = 600;
// The exact wording shown next to the optional box, kept with each record as proof of consent (GDPR Art. 7(1)).
// Change CONSENT_VERSION whenever the wording on /cdsw/ changes.
const CONSENT_VERSION = "cdsw-invites-2026-11-30";
const CONSENT_TEXT = "Yes, Foreningen Custorian may email me invitations to take part in CDSW review rounds, public consultations, pilots and related events. I can withdraw this at any time, through the link in every invitation or at custorian.org/cdsw/unsubscribe. Leaving this unticked does not affect the download.";
const ORIGINS = ["https://custorian.org", "https://www.custorian.org", "http://localhost:8080"];

const cors = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && ORIGINS.includes(origin) ? origin : ORIGINS[0],
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type",
  "Vary": "Origin",
});

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max) : "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const h = { ...cors(origin), "Content-Type": "application/json", "X-Robots-Tag": "noindex, nofollow, noai, noimageai" };
  const out = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: h });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return out(405, { error: "Method not allowed" });
  if (origin && !ORIGINS.includes(origin)) return out(403, { error: "Not allowed from this site" });

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return out(400, { error: "Invalid request" }); }
  if (clean(b.website_hp, 200)) return out(200, { ok: true, files: [] }); // honeypot: quietly ignore bots

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  // Withdrawal of consent to invitations (Art. 7(3)): as easy as giving it. Always answers the same
  // way, so the endpoint never reveals whether an address is on file.
  if (b.action === "withdraw") {
    const email = clean(b.email, 200).toLowerCase();
    if (!EMAIL.test(email)) return out(400, { error: "Please enter a valid email address." });
    await sb.from("governance_applications").insert({ body: "CDSW invitations withdrawn", name: null, email, source: "org_website", details: { consent_version: CONSENT_VERSION, withdrawn_at: new Date().toISOString() } });
    return out(200, { ok: true });
  }

  const name = clean(b.name, 120), location = clean(b.location, 80), email = clean(b.email, 200).toLowerCase(), org = clean(b.organisation, 160);
  if (name.length < 2) return out(400, { error: "Please enter your name." });
  if (location.length < 2) return out(400, { error: "Please enter your country." });
  if (!EMAIL.test(email)) return out(400, { error: "Please enter a valid email address." });
  if (b.accept !== true) return out(400, { error: "Please accept the licence terms." });

  const invites = b.invites === true;
  const now = new Date().toISOString();

  // Only files actually uploaded are offered. None uploaded yet: say so, and record nothing.
  const { data: list } = await sb.storage.from(BUCKET).list(`v${RELEASE}`, { limit: 100 });
  const present = new Set((list ?? []).map((f) => `v${RELEASE}/${f.name}`));
  const available = FILES.filter((f) => present.has(f.path));
  if (!available.length) return out(503, { error: "CDSW version 1.0 is not published yet. Please check back soon." });

  const { error: insErr } = await sb.from("governance_applications").insert({
    body: "CDSW download", name, email, expertise: org || null, source: "org_website",
    details: {
      country: location, organisation: org || null, release: RELEASE, files: available.map((f) => f.key),
      licence_accepted: true, lawful_basis: "Art. 6(1)(f) legitimate interest: record of holders, correction notices, enforcing the download terms",
      invites_consent: invites, ...(invites ? { consent_version: CONSENT_VERSION, consent_text: CONSENT_TEXT, consent_at: now, consent_source: "custorian.org/cdsw/ download form" } : {}),
      retention: "3 years after the release received is replaced", submitted_at: now,
    },
  });
  if (insErr) return out(500, { error: "We could not record your request. Please try again or email info@custorian.org." });

  const files = [];
  for (const f of available) {
    const { data } = await sb.storage.from(BUCKET).createSignedUrl(f.path, LINK_SECONDS, { download: f.path.split("/").pop() });
    if (data?.signedUrl) files.push({ key: f.key, doc: f.doc, format: f.format, licence: f.licence, url: data.signedUrl });
  }
  if (!files.length) return out(500, { error: "The download links could not be created. Please try again." });
  return out(200, { ok: true, release: RELEASE, expiresIn: LINK_SECONDS, files });
});
