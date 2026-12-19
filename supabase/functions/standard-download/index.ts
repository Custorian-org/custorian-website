// Gated downloads of the CDSW v1.0 series (custorian.org/cdsw/), with email verification.
//
// Step 1 (action "request"): the reader gives name, email and country (organisation optional),
//   accepts the licence and download terms, and may separately opt in to invitations. We store a
//   pending request with a hashed 6-digit code and email the code. Nothing is released yet.
// Step 2 (action "verify"): the reader enters the code. On a match within 15 minutes and 5 tries,
//   the request becomes the download record and we return signed links to every file in the
//   release, each valid for 10 minutes. The verified email also confirms the invitation opt-in.
// Withdraw (action "withdraw"): stops invitations for an address (GDPR Art. 7(3)).
//
// The files sit in a private Storage bucket and are never at a public URL. CDSW 2 is not in the
// manifest: it is released on request (/cdsw/request). Unverified requests are deleted after 24 hours.
//
// Email goes out through Custorian's own Google Workspace (smtp.gmail.com, port 465; Supabase blocks 25 and 587).
// Secrets (set by Custorian, never in code): SMTP_USER (e.g. info@custorian.org), SMTP_PASS (a Google app
// password for that account, which needs 2-Step Verification), CODE_PEPPER (any long random string).
// Deploy:  supabase functions deploy standard-download --project-ref trvbspdqonajtsiivxwl --no-verify-jwt
// Publish: upload the final build files to bucket `standard-releases` at the paths below.
import { createClient } from "jsr:@supabase/supabase-js@2";

const BUCKET = "standard-releases";
const RELEASE = "1.0";
// Every public file of the 1 December 2026 pack is offered (Tanya, 30 Nov 2026), grouped by document.
// The PDF is the normative edition; XLSX, CSV and JSON carry the same values for filtering and import.
type F = { key: string; group: string; doc: string; format: string; path: string; licence: string };
const C3 = "v1.0/2_CDSW_3_Control_Set/", C5 = "v1.0/3_CDSW_5_Risk_Catalogue/";
const FILES: F[] = [
  { key: "cdsw1-pdf", group: "CDSW 1 Standard", doc: "Standard (normative)", format: "PDF", path: "v1.0/1_CDSW_1_Standard/CDSW_1_CDSW_Standard_v1_0.pdf", licence: "CC BY-ND 4.0" },
  { key: "cdsw3-pdf", group: "CDSW 3 Control set", doc: "Control set (normative)", format: "PDF", path: C3 + "CDSW_3_Control_Set_v1_0.pdf", licence: "CC BY-ND 4.0" },
  { key: "cdsw3-xlsx", group: "CDSW 3 Control set", doc: "Workbook", format: "XLSX", path: C3 + "CDSW_3_Control_Set_v1_0.xlsx", licence: "CC BY-ND 4.0" },
  { key: "cdsw3-controls-csv", group: "CDSW 3 Control set", doc: "Controls", format: "CSV", path: C3 + "CDSW_3_v1_0_controls.csv", licence: "CC BY-ND 4.0" },
  { key: "cdsw3-controls-json", group: "CDSW 3 Control set", doc: "Controls", format: "JSON", path: C3 + "CDSW_3_v1_0_controls.json", licence: "CC BY-ND 4.0" },
  { key: "cdsw3-applic-csv", group: "CDSW 3 Control set", doc: "Applicability matrix", format: "CSV", path: C3 + "CDSW_3_v1_0_applicability.csv", licence: "CC BY-ND 4.0" },
  { key: "cdsw3-applic-json", group: "CDSW 3 Control set", doc: "Applicability matrix", format: "JSON", path: C3 + "CDSW_3_v1_0_applicability.json", licence: "CC BY-ND 4.0" },
  { key: "cdsw3-params-csv", group: "CDSW 3 Control set", doc: "Parameters", format: "CSV", path: C3 + "CDSW_3_v1_0_parameters.csv", licence: "CC BY-ND 4.0" },
  { key: "cdsw3-params-json", group: "CDSW 3 Control set", doc: "Parameters", format: "JSON", path: C3 + "CDSW_3_v1_0_parameters.json", licence: "CC BY-ND 4.0" },
  { key: "cdsw3-licence", group: "CDSW 3 Control set", doc: "Licence", format: "TXT", path: C3 + "LICENCE.txt", licence: "" },
  { key: "cdsw5-pdf", group: "CDSW 5 Risk catalogue", doc: "Risk catalogue", format: "PDF", path: C5 + "CDSW_5_Risk_Catalogue_v1_0.pdf", licence: "CC BY-ND 4.0" },
  { key: "cdsw5-xlsx", group: "CDSW 5 Risk catalogue", doc: "Workbook", format: "XLSX", path: C5 + "CDSW_5_Risk_Catalogue_v1_0.xlsx", licence: "CC BY-ND 4.0" },
  { key: "cdsw5-risks-csv", group: "CDSW 5 Risk catalogue", doc: "Risks", format: "CSV", path: C5 + "CDSW_5_v1_0_risks.csv", licence: "CC BY-ND 4.0" },
  { key: "cdsw5-risks-json", group: "CDSW 5 Risk catalogue", doc: "Risks", format: "JSON", path: C5 + "CDSW_5_v1_0_risks.json", licence: "CC BY-ND 4.0" },
  { key: "cdsw5-licence", group: "CDSW 5 Risk catalogue", doc: "Licence", format: "TXT", path: C5 + "LICENCE.txt", licence: "" },
  { key: "access-note", group: "CDSW 2 access note", doc: "How to obtain CDSW 2", format: "PDF", path: "v1.0/4_CDSW_2_Access_Note/CDSW_2_Access_Note_v1_0.pdf", licence: "CC BY-ND 4.0" },
  { key: "overlays-xlsx", group: "Regulatory Overlays, EU and UK (informative)", doc: "Overlays workbook", format: "XLSX", path: "v1.0/5_Regulatory_Overlays_EU_UK_informative/CDSW_Regulatory_Overlays_v1_0.xlsx", licence: "CC BY 4.0" },
  { key: "sha256", group: "Checksums", doc: "SHA-256 checksums of every file", format: "TXT", path: "v1.0/SHA256SUMS.txt", licence: "" },
];
const LINK_SECONDS = 600;          // signed download links
const CODE_MINUTES = 15;           // code validity
const MAX_TRIES = 5;               // wrong codes before the request is void
const MAX_CODES_PER_HOUR = 3;      // per email address
const PENDING_TTL_HOURS = 24;      // unverified requests are deleted after this
const FROM_NAME = "Foreningen Custorian";
const ORIGINS = ["https://custorian.org", "https://www.custorian.org", "http://localhost:8080"];

// The exact wording shown next to the optional box, kept with each record as proof of consent (GDPR Art. 7(1)).
// Change CONSENT_VERSION whenever the wording on /cdsw/ changes.
const CONSENT_VERSION = "cdsw-invites-2026-11-30";
const CONSENT_TEXT = "Yes, Foreningen Custorian may email me invitations to take part in CDSW review rounds, public consultations, pilots and related events. I can withdraw this at any time, through the link in every invitation or at custorian.org/cdsw/unsubscribe. Leaving this unticked does not affect the download.";

const PENDING = "CDSW download pending", DONE = "CDSW download", WITHDRAWN = "CDSW invitations withdrawn";

const cors = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && ORIGINS.includes(origin) ? origin : ORIGINS[0],
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type",
  "Vary": "Origin",
});
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max) : "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf)).map((x) => x.toString(16).padStart(2, "0")).join("");
async function hashCode(code: string, requestId: string) {
  const pepper = Deno.env.get("CODE_PEPPER") ?? "";
  return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${pepper}:${requestId}:${code}`)));
}
function sixDigits() {
  const a = new Uint32Array(1); crypto.getRandomValues(a);
  return String(a[0] % 1_000_000).padStart(6, "0");
}
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

async function sendCode(to: string, name: string, code: string) {
  const text = `Hello ${name},

Your code to download the CDSW documents is:

${code}

Enter it on custorian.org/cdsw within ${CODE_MINUTES} minutes. If you did not ask for this, ignore this email: nothing is released and your details are deleted within ${PENDING_TTL_HOURS} hours.

Foreningen Custorian, CVR 46399455, Copenhagen
Privacy: https://custorian.org/privacy-policy.html#cdsw`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1a1a2e;max-width:520px">
<p>Hello ${name.replace(/[<>&"]/g, "")},</p><p>Your code to download the CDSW documents is:</p>
<p style="font-size:30px;font-weight:700;letter-spacing:6px;font-family:monospace">${code}</p>
<p>Enter it on custorian.org/cdsw within ${CODE_MINUTES} minutes. If you did not ask for this, ignore this email: nothing is released and your details are deleted within ${PENDING_TTL_HOURS} hours.</p>
<p style="color:#6b7280;font-size:12px">Foreningen Custorian, CVR 46399455, Copenhagen · <a href="https://custorian.org/privacy-policy.html#cdsw">Privacy</a></p></div>`;
  const user = Deno.env.get("SMTP_USER"), pass = Deno.env.get("SMTP_PASS");
  if (!user || !pass) { console.error("SMTP_USER or SMTP_PASS not set"); return false; }
  try {
    await smtpSend(user, pass, to, `Your CDSW download code: ${code}`, text, html);
    return true;
  } catch (e) {
    console.error("SMTP send failed:", e instanceof Error ? e.message : String(e));
    return false;
  }
}

// Minimal SMTP over implicit TLS (smtp.gmail.com:465). No third-party library: the common Deno
// mail libraries break on the current Supabase edge runtime.
const b64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const wrap76 = (s: string) => s.replace(/.{1,76}/g, (m) => m + "\r\n");
async function smtpSend(user: string, pass: string, to: string, subject: string, text: string, html: string) {
  const conn = await Deno.connectTls({ hostname: "smtp.gmail.com", port: 465 });
  const enc = new TextEncoder(), dec = new TextDecoder();
  let buf = "";
  const read = async (): Promise<string> => {
    // Read until a complete final reply line ("250 ..." rather than "250-...").
    const chunk = new Uint8Array(4096);
    const deadline = Date.now() + 15000;
    while (true) {
      const lines = buf.split("\r\n");
      for (let k = 0; k < lines.length - 1; k++) {
        if (/^\d{3} /.test(lines[k])) { const reply = lines.slice(0, k + 1).join("\n"); buf = lines.slice(k + 1).join("\r\n"); return reply; }
      }
      if (Date.now() > deadline) throw new Error("SMTP timeout");
      const n = await conn.read(chunk);
      if (n === null) throw new Error("SMTP connection closed");
      buf += dec.decode(chunk.subarray(0, n));
    }
  };
  // `step` names the stage for the log; the line sent is never logged (it may be a credential).
  const cmd = async (line: string, expect: string, step: string) => {
    if (line) await conn.write(enc.encode(line + "\r\n"));
    const reply = await read();
    if (!reply.startsWith(expect)) throw new Error(`SMTP ${step}: ${reply.slice(0, 120)}`);
    return reply;
  };
  try {
    await cmd("", "220", "greeting");
    await cmd("EHLO custorian.org", "250", "EHLO");
    await cmd("AUTH LOGIN", "334", "AUTH");
    await cmd(b64(user), "334", "AUTH username");
    await cmd(b64(pass), "235", "AUTH password");
    await cmd(`MAIL FROM:<${user}>`, "250", "MAIL FROM");
    await cmd(`RCPT TO:<${to}>`, "250", "RCPT TO");
    await cmd("DATA", "354", "DATA");
    const boundary = "b" + crypto.randomUUID().replace(/-/g, "");
    const msg = [
      `From: =?UTF-8?B?${b64(FROM_NAME)}?= <${user}>`, `To: <${to}>`, `Reply-To: <${user}>`,
      `Subject: =?UTF-8?B?${b64(subject)}?=`, `Date: ${new Date().toUTCString()}`,
      `Message-ID: <${crypto.randomUUID()}@custorian.org>`, "MIME-Version: 1.0",
      `Content-Type: multipart/alternative; boundary="${boundary}"`, "",
      `--${boundary}`, "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", wrap76(b64(text)),
      `--${boundary}`, "Content-Type: text/html; charset=UTF-8", "Content-Transfer-Encoding: base64", "", wrap76(b64(html)),
      `--${boundary}--`, "",
    ].join("\r\n");
    await conn.write(enc.encode(msg + "\r\n.\r\n"));
    const r = await read();
    if (!r.startsWith("250")) throw new Error(`SMTP DATA end: ${r.slice(0, 120)}`);
    await conn.write(enc.encode("QUIT\r\n")).catch(() => {});
  } finally {
    try { conn.close(); } catch { /* already closed */ }
  }
}

Deno.serve(async (req) => {
  try { return await handle(req); } catch (e) {
    console.error("standard-download failed:", e instanceof Error ? e.stack ?? e.message : String(e));
    return new Response(JSON.stringify({ error: "Something went wrong on our side. Please try again or email cdsw@custorian.org." }), { status: 500, headers: { ...cors(req.headers.get("origin")), "Content-Type": "application/json" } });
  }
});

async function handle(req: Request): Promise<Response> {
  const origin = req.headers.get("origin");
  const h = { ...cors(origin), "Content-Type": "application/json", "X-Robots-Tag": "noindex, nofollow, noai, noimageai" };
  const out = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: h });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return out(405, { error: "Method not allowed" });
  if (origin && !ORIGINS.includes(origin)) return out(403, { error: "Not allowed from this site" });

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return out(400, { error: "Invalid request" }); }
  if (clean(b.website_hp, 200)) return out(200, { ok: true, requestId: crypto.randomUUID() }); // honeypot

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const now = new Date();

  // Housekeeping: unverified requests older than 24 hours are deleted (storage limitation, Art. 5(1)(e)).
  await sb.from("governance_applications").delete().eq("body", PENDING).lt("created_at", new Date(now.getTime() - PENDING_TTL_HOURS * 3600_000).toISOString());

  const action = b.action ?? "request";

  if (action === "withdraw") {
    const email = clean(b.email, 200).toLowerCase();
    if (!EMAIL.test(email)) return out(400, { error: "Please enter a valid email address." });
    await sb.from("governance_applications").insert({ body: WITHDRAWN, name: "(invitation withdrawal)", email, source: "org_website", details: { consent_version: CONSENT_VERSION, withdrawn_at: now.toISOString() } });
    return out(200, { ok: true }); // same answer whether or not the address is on file
  }

  // A link on the results list was clicked (19 Dec 2026, Waheed: the dashboard shows what was downloaded).
  // Records the file key and time on the verified download record. Unknown keys and rows are ignored.
  if (action === "clicked") {
    const requestId = clean(b.requestId, 64), key = clean(b.key, 64);
    if (!requestId || !FILES.some((f) => f.key === key)) return out(200, { ok: true });
    const { data: row } = await sb.from("governance_applications").select("id, details").eq("id", requestId).eq("body", DONE).maybeSingle();
    if (!row) return out(200, { ok: true });
    const d = (row.details ?? {}) as Record<string, unknown>;
    const got = Array.isArray(d.downloaded) ? (d.downloaded as { key: string; at: string }[]) : [];
    if (got.length < 100) {
      got.push({ key, at: now.toISOString() });
      await sb.from("governance_applications").update({ details: { ...d, downloaded: got } }).eq("id", row.id);
    }
    return out(200, { ok: true });
  }

  // Only files actually uploaded are offered. None yet: say so, and record nothing.
  // Files sit in sub-folders, as in the release build, so SHA256SUMS.txt checks unchanged.
  const dirs = [...new Set(FILES.map((f) => f.path.split("/").slice(0, -1).join("/")))];
  const present = new Set<string>();
  for (const dir of dirs) {
    const { data: list } = await sb.storage.from(BUCKET).list(dir, { limit: 100 });
    for (const f of list ?? []) present.add(`${dir}/${f.name}`);
  }
  const available = FILES.filter((f) => present.has(f.path));
  if (!available.length) return out(503, { error: "CDSW version 1.0 can be downloaded from 1 December 2026. Please try again then." });

  if (action === "request") {
    const name = clean(b.name, 120), country = clean(b.location, 80), email = clean(b.email, 200).toLowerCase(), org = clean(b.organisation, 160);
    if (name.length < 2) return out(400, { error: "Please enter your name." });
    if (country.length < 2) return out(400, { error: "Please enter your country." });
    if (!EMAIL.test(email)) return out(400, { error: "Please enter a valid email address." });
    if (b.accept !== true) return out(400, { error: "Please accept the licence and download terms." });

    const hourAgo = new Date(now.getTime() - 3600_000).toISOString();
    const { count } = await sb.from("governance_applications").select("id", { count: "exact", head: true }).eq("body", PENDING).eq("email", email).gt("created_at", hourAgo);
    if ((count ?? 0) >= MAX_CODES_PER_HOUR) return out(429, { error: "Too many codes requested for this address. Please wait an hour, or email info@custorian.org." });

    const invites = b.invites === true;
    const { data: row, error } = await sb.from("governance_applications").insert({
      body: PENDING, name, email, expertise: org || null, source: "org_website",
      details: {
        country, organisation: org || null, release: RELEASE, licence_accepted: true, terms_accepted_at: now.toISOString(),
        invites_consent: invites, ...(invites ? { consent_version: CONSENT_VERSION, consent_text: CONSENT_TEXT, consent_at: now.toISOString(), consent_source: "custorian.org/cdsw/ download form" } : {}),
        tries: 0, code_expires_at: new Date(now.getTime() + CODE_MINUTES * 60_000).toISOString(),
      },
    }).select("id").single();
    if (error || !row) return out(500, { error: "We could not record your request. Please try again or email info@custorian.org." });

    const requestId = String(row.id), code = sixDigits();
    const code_hash = await hashCode(code, requestId);
    const { data: cur } = await sb.from("governance_applications").select("details").eq("id", row.id).single();
    await sb.from("governance_applications").update({ details: { ...(cur?.details ?? {}), code_hash } }).eq("id", row.id);
    if (!(await sendCode(email, name, code))) {
      await sb.from("governance_applications").delete().eq("id", row.id);
      return out(502, { error: "We could not send the code to that address. Please check it, or email info@custorian.org." });
    }
    return out(200, { ok: true, requestId, minutes: CODE_MINUTES });
  }

  if (action === "verify") {
    const requestId = clean(b.requestId, 64), code = clean(b.code, 12).replace(/\s/g, "");
    if (!requestId || !/^\d{6}$/.test(code)) return out(400, { error: "Please enter the 6-digit code from the email." });
    const { data: row } = await sb.from("governance_applications").select("id, email, details, body").eq("id", requestId).eq("body", PENDING).maybeSingle();
    if (!row) return out(400, { error: "This code has expired. Please fill in the form again to get a new one." });
    const d = (row.details ?? {}) as Record<string, unknown>;
    const tries = Number(d.tries ?? 0) + 1;
    if (tries > MAX_TRIES || String(d.code_expires_at ?? "") < now.toISOString()) {
      await sb.from("governance_applications").delete().eq("id", row.id);
      return out(400, { error: "This code has expired. Please fill in the form again to get a new one." });
    }
    const ok = typeof d.code_hash === "string" && safeEqual(await hashCode(code, String(row.id)), d.code_hash);
    if (!ok) {
      await sb.from("governance_applications").update({ details: { ...d, tries } }).eq("id", row.id);
      return out(400, { error: `That code is not right. ${MAX_TRIES - tries} tries left.` });
    }
    // Verified: the pending request becomes the download record. Code material is removed.
    const { code_hash: _h, tries: _t, code_expires_at: _e, ...keep } = d;
    const files = [];
    for (const f of available) {
      const { data } = await sb.storage.from(BUCKET).createSignedUrl(f.path, LINK_SECONDS, { download: f.path.split("/").pop() });
      if (data?.signedUrl) files.push({ key: f.key, group: f.group, doc: f.doc, format: f.format, licence: f.licence, url: data.signedUrl });
    }
    if (!files.length) return out(500, { error: "The download links could not be created. Please try again." });
    await sb.from("governance_applications").update({
      body: DONE,
      details: { ...keep, email_verified_at: now.toISOString(), files: files.map((f) => f.key),
        lawful_basis: "Art. 6(1)(f) legitimate interest: record of holders, correction notices, enforcing the download terms",
        retention: "3 years after the release received is replaced" },
    }).eq("id", row.id);
    return out(200, { ok: true, release: RELEASE, expiresIn: LINK_SECONDS, files });
  }

  return out(400, { error: "Invalid request" });
}
