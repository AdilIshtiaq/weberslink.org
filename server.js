const http = require("http");
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const chat = require("./chat");
const outreach = require("./outreach");
const outreachStore = require("./outreach/store");

let nodemailer = null;
try {
  nodemailer = require("nodemailer");
} catch (e) {
  console.warn("nodemailer not installed — leads will only be logged.");
}

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");
const LEADS_FILE = path.join(__dirname, "leads", "leads.jsonl");
const LEAD_TO = process.env.LEAD_TO || "hassan@weberslink.org";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
  ".zip": "application/zip",
};
const COMPRESSIBLE = new Set([".html", ".css", ".js", ".json", ".xml", ".txt", ".svg", ".webmanifest"]);

// ---------- Email ----------
const smtpReady = nodemailer && process.env.SMTP_USER && process.env.SMTP_PASS;
const transporter = smtpReady
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.hostinger.com",
      port: Number(process.env.SMTP_PORT || 465),
      secure: Number(process.env.SMTP_PORT || 465) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null;
if (!smtpReady) console.warn("SMTP_USER/SMTP_PASS not set — leads will be logged, not emailed.");

const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** A project brief is kept in the outreach data folder, and if the sender is one of our outreach leads the lead is
 * marked as replied/interested so the email sequence stops. Never throws: the brief is already logged and emailed. */
function saveBrief(lead) {
  try {
    outreachStore.ensureDir();
    fs.appendFileSync(outreachStore.P("briefs.jsonl"), JSON.stringify({ ...lead, ip: undefined }) + "\n");
  } catch (e) {
    console.error("Could not save brief:", e.message);
  }
  try {
    const row = outreachStore.loadTracking().find((t) => t.email.toLowerCase() === lead.email.toLowerCase());
    if (row && !["unsubscribed", "bounced", "do-not-contact"].includes(row.status)) {
      outreachStore.updateLead(lead.email, {
        status: "replied",
        reply_label: "interested",
        reply_summary: `Filled the project form: ${lead.service || "service not chosen"}${lead.package ? ", " + lead.package : ""}${lead.budget ? ", budget " + lead.budget : ""}.`,
        reply_text: lead.message,
        reply_subject: "Project brief (form)",
      });
    }
  } catch (e) {
    console.error("Could not update lead from brief:", e.message);
  }
}

async function deliverLead(lead) {
  try {
    fs.mkdirSync(path.dirname(LEADS_FILE), { recursive: true });
    fs.appendFileSync(LEADS_FILE, JSON.stringify(lead) + "\n");
  } catch (e) {
    console.error("Could not write lead file:", e.message);
  }
  console.log("NEW LEAD:", JSON.stringify(lead));
  if (lead.type === "brief") saveBrief(lead);
  if (!transporter) return;

  const isAudit = lead.type === "audit";
  const isChat = lead.type === "chat";
  const isBrief = lead.type === "brief";
  const rows = Object.entries(lead)
    .filter(([k]) => k !== "ip")
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666">${esc(k)}</td><td style="padding:4px 0">${esc(v)}</td></tr>`)
    .join("");
  await transporter.sendMail({
    from: `"WebersLink Website" <${process.env.SMTP_USER}>`,
    to: LEAD_TO,
    replyTo: lead.email,
    subject: isAudit
      ? `New audit request — ${lead.website || lead.email}`
      : isBrief
        ? `New project brief — ${lead.business || lead.name} (${lead.service || "general"})`
        : isChat
        ? `New AI chat lead — ${lead.name}${lead.business ? " (" + lead.business + ")" : ""}`
        : `New call request — ${lead.name} (${lead.service || "general"})`,
    html: `<h2>${isAudit ? "Free website audit request" : isBrief ? "Project brief from the /start form" : isChat ? "Lead from the AI chat assistant" : "Strategy call request"}</h2><table style="white-space:pre-wrap">${rows}</table>`,
  });
  await transporter.sendMail({
    from: `"WebersLink" <${process.env.SMTP_USER}>`,
    to: lead.email,
    subject: isAudit ? "Your free website audit is on its way" : isBrief ? "We got your project details" : "Thanks — let's find a time to talk",
    text: isBrief
      ? `Hi ${lead.name},\n\nThanks for sending the details for ${lead.business || "your project"}. We'll read everything and reply within 24 hours with next steps and any questions.\n\nIf you think of anything else, just reply to this email.\n\n— The WebersLink team\nhttps://weberslink.org`
      : isAudit
      ? `Hi${lead.name ? " " + lead.name : ""},\n\nThanks for requesting a free audit of ${lead.website}. We'll review your site and send a short video walkthrough with the top improvements within 48 hours.\n\n— The WebersLink team\nhttps://weberslink.org`
      : `Hi ${lead.name},\n\nThanks for reaching out to WebersLink. We've received your details and will reply within 24 hours with a few times for your free strategy call${lead.timezone ? ` (in your time zone: ${lead.timezone})` : ""}.\n\nIf it's urgent, just reply to this email.\n\n— The WebersLink team\nhttps://weberslink.org`,
  });
}

// ---------- Lead API ----------
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 5;
}

function sendJson(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(obj));
}

function handleLead(req, res) {
  let body = "";
  req.on("data", (chunk) => {
    body += chunk;
    if (body.length > 20000) req.destroy();
  });
  req.on("end", async () => {
    let data;
    try {
      data = JSON.parse(body);
    } catch (e) {
      return sendJson(res, 400, { ok: false, error: "Invalid request." });
    }
    // Honeypot: real visitors never fill this hidden field
    if (data.fax) return sendJson(res, 200, { ok: true });

    const ip = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
    if (rateLimited(ip)) return sendJson(res, 429, { ok: false, error: "Too many requests — please try again later." });

    const clip = (v, n = 300) => String(v || "").trim().slice(0, n);
    const lead = {
      type: data.type === "audit" ? "audit" : data.type === "brief" ? "brief" : "call",
      business: clip(data.business, 150),
      links: clip(data.links, 1000),
      name: clip(data.name, 100),
      email: clip(data.email, 200),
      website: clip(data.website, 300),
      service: clip(data.service, 100),
      budget: clip(data.budget, 100),
      timeline: clip(data.timeline, 100),
      package: clip(data.package, 100),
      message: clip(data.message, 3000),
      timezone: clip(data.timezone, 100),
      page: clip(data.page, 300),
      time: new Date().toISOString(),
      ip,
    };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) return sendJson(res, 400, { ok: false, error: "Please enter a valid email." });
    if (lead.type === "call" && !lead.name) return sendJson(res, 400, { ok: false, error: "Please enter your name." });
    if (lead.type === "brief" && (!lead.name || !lead.business || !lead.message)) return sendJson(res, 400, { ok: false, error: "Please fill in your name, business and what you need." });
    if (lead.type === "audit" && !lead.website) return sendJson(res, 400, { ok: false, error: "Please enter your website." });

    try {
      await deliverLead(lead);
      sendJson(res, 200, { ok: true });
    } catch (e) {
      console.error("Lead email failed:", e.message);
      // Lead is already logged; still confirm to the visitor
      sendJson(res, 200, { ok: true });
    }
  });
}

// ---------- Static files ----------
function cacheHeader(ext, urlPath) {
  if (ext === ".html" || urlPath.startsWith("/admin/")) return "no-cache"; // dashboard script must never be stale after an update
  if (urlPath.startsWith("/vendor/") || urlPath.startsWith("/images/") || urlPath.startsWith("/assets/fonts/")) return "public, max-age=2592000";
  return "public, max-age=86400";
}

// Compressed copies are kept in memory, so each file is compressed once and not on every visit.
const packedFiles = new Map();
function packed(file, data, enc) {
  const key = enc + file, hit = packedFiles.get(key);
  if (hit && hit.src.equals(data)) return hit.out;
  const out = enc === "br" ? zlib.brotliCompressSync(data, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }) : zlib.gzipSync(data, { level: 9 });
  packedFiles.set(key, { src: data, out });
  return out;
}

function serveStatic(req, res) {
  let urlPath;
  try {
    urlPath = decodeURIComponent(req.url.split("?")[0]);
  } catch (e) {
    res.writeHead(400);
    return res.end("Bad request");
  }
  let filePath = path.normalize(path.join(PUBLIC_DIR, urlPath));
  if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.stat(filePath, (err, stats) => {
    if (!err && stats.isDirectory()) filePath = path.join(filePath, "index.html");
    else if (err && !path.extname(filePath)) filePath += ".html"; // /privacy -> privacy.html

    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        return fs.readFile(path.join(PUBLIC_DIR, "404.html"), (e404, page) => {
          res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
          res.end(e404 ? "404 Not Found" : page);
        });
      }
      const ext = path.extname(filePath).toLowerCase();
      const headers = {
        "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
        "Cache-Control": cacheHeader(ext, urlPath),
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "strict-origin-when-cross-origin",
      };
      if (ext === ".zip") headers["Content-Disposition"] = `attachment; filename="${path.basename(filePath)}"`;
      if (urlPath.startsWith("/admin/")) {
        headers["X-Frame-Options"] = "DENY"; // the admin page must never be embedded in another site
        headers["Content-Security-Policy"] = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'";
        headers["X-Robots-Tag"] = "noindex, nofollow";
        headers["Cache-Control"] = "no-store";
      }
      const accept = req.headers["accept-encoding"] || "", enc = /\bbr\b/.test(accept) ? "br" : /\bgzip\b/.test(accept) ? "gzip" : "";
      if (COMPRESSIBLE.has(ext) && enc) {
        headers["Content-Encoding"] = enc;
        headers["Vary"] = "Accept-Encoding";
        res.writeHead(200, headers);
        return res.end(packed(filePath, data, enc));
      }
      res.writeHead(200, headers);
      res.end(data);
    });
  });
}

// ---------- SEO redirects: one canonical host and clean URLs ----------
const CANONICAL_HOST = process.env.CANONICAL_HOST || "weberslink.org";
function redirect(res, location) {
  res.writeHead(301, { Location: location, "Cache-Control": "public, max-age=86400" });
  res.end();
}
// Old addresses that moved: pages that were merged into one of the six services keep working (301).
const LEGACY_REDIRECTS = {
  "/weberslink-forms-pro": "/plugins/weberslink-forms-pro",
  "/services/in-house-tech-team": "/services/forward-deployed-engineers",
  "/services/website-redesign": "/services/web-design",
  "/services/cms-development": "/services/web-design",
  "/offers": "/services/",
  "/offers/lead-command-center": "/services/ai-automation",
  "/offers/ai-workflow-agents": "/services/ai-automation",
  "/offers/knowledge-assistant": "/services/ai-automation",
  "/offers/follow-up-engine": "/services/automation",
  "/offers/document-automation": "/services/automation",
  "/offers/ai-team-rollout": "/services/forward-deployed-engineers",
  "/offers/local-growth-engine": "/services/seo",
  "/industries": "/services/web-design",
  "/industries/home-builders": "/services/web-design",
  "/industries/contractors": "/services/web-design",
  "/industries/manufacturers": "/services/web-design",
  "/blog/contractor-website-checklist": "/blog/small-business-website-checklist",
  "/industries/professional-services": "/services/web-design",
};
function seoRedirect(req, res) {
  const host = (req.headers.host || "").toLowerCase();
  const [rawPath, query] = req.url.split("?");
  const qs = query ? "?" + query : "";
  if (host === "www." + CANONICAL_HOST) return redirect(res, `https://${CANONICAL_HOST}${req.url}`), true;
  if (/^\/(demos|book)(\/|$)/.test(rawPath)) return redirect(res, "/"), true; // the booking system and its demo were removed
  if (/^\/work\/(devziner-studio)(\.html)?\/?$/.test(rawPath)) return redirect(res, "/work/"), true; // not listed (the other client case studies have their own pages)
  if (LEGACY_REDIRECTS[rawPath.replace(/\.html$/, "").replace(/\/+$/, "")]) return redirect(res, LEGACY_REDIRECTS[rawPath.replace(/\.html$/, "").replace(/\/+$/, "")] + qs), true;
  let p = rawPath.replace(/\/{2,}/g, "/");
  if (/\/index\.html$/.test(p)) p = p.replace(/index\.html$/, "");
  else if (/\.html$/.test(p) && p !== "/404.html") p = p.replace(/\.html$/, "");
  if (p.length > 1 && p.endsWith("/") && !fs.existsSync(path.join(PUBLIC_DIR, p, "index.html"))) p = p.replace(/\/+$/, "");
  if (!p.endsWith("/") && !path.extname(p) && fs.existsSync(path.join(PUBLIC_DIR, p, "index.html"))) p += "/";
  if (p !== rawPath) return redirect(res, p + qs), true;
  return false;
}

const server = http.createServer((req, res) => {
  if (outreach.handle(req, res)) return;
  if (req.method === "POST" && req.url === "/api/lead") return handleLead(req, res);
  if (req.method === "POST" && req.url === "/api/chat") return chat.handleChat(req, res, { deliverLead });
  if (req.method === "GET" && req.url === "/api/chat/status") return chat.handleStatus(req, res);
  if (req.method === "GET" && req.url === "/api/health") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({ ok: true, version: require("./package.json").version, node: process.version, chat: chat.enabled, email: Boolean(smtpReady) }));
  }
  if ((req.method === "GET" || req.method === "HEAD") && seoRedirect(req, res)) return;
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405);
    return res.end("Method not allowed");
  }
  serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  outreach.startScheduler();
});
