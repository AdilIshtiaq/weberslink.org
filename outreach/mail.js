/*
 * Real mailbox: SMTP send via nodemailer, inbox scan + Sent-folder copy via imapflow.
 * The engine only needs this small interface, so tests can pass a fake mailbox instead:
 *   { addr, name, send(msg), scanInbox(sinceDays), close() }
 */
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const MailComposer = require("nodemailer/lib/mail-composer");
const { freshReply } = require("./inbound");

function passwordFor(box) {
  // Passwords only ever come from environment variables: never from files or the dashboard.
  return process.env[`OUTREACH_PASSWORD_${box.id}`] || (box.id === 1 ? process.env.OUTREACH_PASSWORD : "") || "";
}

class Mailbox {
  constructor(conf) {
    this.id = conf.id;
    this.addr = String(conf.email || "").trim();
    this.name = conf.from_name || "";
    this.conf = conf;
    this.pw = passwordFor(conf);
    this.transport = null;
  }

  hasPassword() { return Boolean(this.pw); }

  smtp() {
    if (!this.transport) {
      const port = Number(this.conf.smtp_port || 465);
      this.transport = nodemailer.createTransport({
        host: this.conf.smtp_host || "smtp.hostinger.com", port, secure: port === 465, requireTLS: port !== 465, // never fall back to plain text
        auth: { user: this.addr, pass: this.pw }, connectionTimeout: 30000, socketTimeout: 60000,
      });
    }
    return this.transport;
  }

  /** msg: { to, subject, text, html, attachments[], inReplyTo, references[], listUnsubscribe } -> adds messageId */
  build(msg) {
    const domain = this.addr.split("@")[1];
    return {
      from: { name: this.name, address: this.addr },
      to: msg.to, subject: msg.subject, text: msg.text, html: msg.html || undefined,
      attachments: msg.attachments && msg.attachments.length ? msg.attachments : undefined,
      messageId: `<${crypto.randomBytes(12).toString("hex")}@${domain}>`,
      date: new Date(),
      inReplyTo: msg.inReplyTo || undefined,
      references: msg.references && msg.references.length ? msg.references : undefined,
      headers: this.headers(msg),
    };
  }

  /** Cold emails carry the one-click unsubscribe pair Gmail and Yahoo require (RFC 8058) when we have an https address for it. */
  headers(msg) {
    const h = {};
    if (msg.warmup) h["X-Warmup"] = msg.warmup;
    if (msg.listUnsubscribe === false) return h;
    const mailto = `<mailto:${this.addr}?subject=unsubscribe>`;
    if (/^https:\/\/|^http:\/\/localhost/.test(msg.unsubscribeUrl || "")) {
      h["List-Unsubscribe"] = `<${msg.unsubscribeUrl}>, ${mailto}`;
      h["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click";
    } else h["List-Unsubscribe"] = mailto;
    return h;
  }

  async send(msg, { saveCopy = true } = {}) {
    const mail = this.build(msg);
    await this.smtp().sendMail(mail);
    if (saveCopy) await this.saveToSent(mail).catch((e) => { this.warn && this.warn(`could not save copy to Sent folder: ${e.message}`); });
    return { messageId: mail.messageId };
  }

  async imap() {
    const { ImapFlow } = require("imapflow");
    const client = new ImapFlow({
      host: this.conf.imap_host || "imap.hostinger.com", port: Number(this.conf.imap_port || 993), secure: true,
      auth: { user: this.addr, pass: this.pw }, logger: false,
    });
    client.on("error", () => {});
    await client.connect();
    return client;
  }

  async saveToSent(mail) {
    const raw = await new Promise((res, rej) => new MailComposer(mail).compile().build((e, b) => (e ? rej(e) : res(b))));
    const client = await this.imap();
    try {
      const sent = (await client.list()).find((b) => b.specialUse === "\\Sent") || (await client.list()).find((b) => /^(inbox\.)?sent( items| messages)?$/i.test(b.path));
      if (sent) await client.append(sent.path, raw, ["\\Seen"]);
    } finally { await client.logout().catch(() => {}); }
  }

  /**
   * New inbox messages, oldest first, in the shape classify() expects. Never marks anything as read.
   * opts: { sinceDays, afterUid, uidValidity, max } - with afterUid (and an unchanged uidValidity) only newer
   * messages are fetched, so each run reads each message once. Returns { messages, maxUid, uidValidity }.
   */
  async scanInbox(opts = {}) {
    const { simpleParser } = require("mailparser");
    const max = opts.max || 2000;
    const client = await this.imap();
    const messages = [];
    let maxUid = opts.afterUid || 0, uidValidity = opts.uidValidity;
    try {
      const lock = await client.getMailboxLock("INBOX", { readOnly: true });
      try {
        uidValidity = Number(client.mailbox.uidValidity);
        const incremental = opts.afterUid && String(opts.uidValidity) === String(uidValidity);
        const found = incremental
          ? await client.search({ uid: `${opts.afterUid + 1}:*` }, { uid: true })
          : await client.search({ since: new Date(Date.now() - (opts.sinceDays || 45) * 864e5) }, { uid: true });
        const uids = (found || []).filter((u) => !incremental || u > opts.afterUid).sort((a, b) => a - b).slice(0, max);
        if (!incremental) maxUid = 0;
        for (const uid of uids) {
          // Headers + text only: attachments are cut off at 150 KB so one huge message can't stall a run.
          const m = await client.fetchOne(String(uid), { source: { maxLength: 150000 } }, { uid: true });
          maxUid = Math.max(maxUid, uid);
          if (!m || !m.source) continue;
          try { messages.push(await parseIncoming(await simpleParser(m.source))); } catch (e) { /* unreadable message: skip it */ }
        }
      } finally { lock.release(); }
    } finally { await client.logout().catch(() => {}); }
    return { messages, maxUid, uidValidity };
  }

  /**
   * The newest message in the inbox from one address (its new text only, not the quoted history), or null.
   * Used to show an older reply that was not saved when it arrived. Read-only: nothing is marked as read.
   */
  async findReplyFrom(address, { sinceDays = 180 } = {}) {
    const { simpleParser } = require("mailparser");
    const want = String(address || "").trim().toLowerCase();
    const client = await this.imap();
    try {
      const lock = await client.getMailboxLock("INBOX", { readOnly: true });
      try {
        const found = (await client.search({ from: want, since: new Date(Date.now() - sinceDays * 864e5) }, { uid: true })) || [];
        for (const uid of found.sort((a, b) => b - a).slice(0, 5)) {
          const m = await client.fetchOne(String(uid), { source: { maxLength: 150000 } }, { uid: true });
          if (!m || !m.source) continue;
          let parsed, msg;
          try { parsed = await simpleParser(m.source); msg = await parseIncoming(parsed); } catch (e) { continue; }
          if (msg.from !== want) continue; // the search matches part of an address
          const text = String(msg.fresh || msg.body || "").trim();
          if (text) return { text, subject: msg.subject, date: parsed.date ? parsed.date.toISOString() : "" };
        }
        return null;
      } finally { lock.release(); }
    } finally { await client.logout().catch(() => {}); }
  }

  /**
   * Warm-up helper: finds unread warm-up messages (header X-Warmup) in the inbox and the spam folder, marks them read,
   * moves any found in spam back to the inbox, and says where each one had landed. Returns
   * [{ folder: "inbox" | "spam", from, subject, messageId, token, isReply }]. Only our own warm-up mail is touched.
   */
  async warmupSweep({ max = 20 } = {}) {
    const { simpleParser } = require("mailparser");
    const client = await this.imap();
    const out = [];
    try {
      const list = await client.list();
      const junk = list.find((b) => b.specialUse === "\\Junk") || list.find((b) => /^(inbox\.)?(junk|spam)( e-?mail)?$/i.test(b.path));
      const folders = [["inbox", "INBOX"], ...(junk ? [["spam", junk.path]] : [])];
      for (const [folder, path] of folders) {
        const lock = await client.getMailboxLock(path);
        try {
          const uids = ((await client.search({ seen: false, header: { "x-warmup": true } }, { uid: true })) || []).slice(0, max);
          for (const uid of uids) {
            const m = await client.fetchOne(String(uid), { source: { maxLength: 30000 } }, { uid: true });
            if (!m || !m.source) continue;
            const p = await simpleParser(m.source);
            const token = String(p.headers.get("x-warmup") || "");
            if (!token) continue;
            const from = p.from && p.from.value && p.from.value[0] ? String(p.from.value[0].address || "").toLowerCase() : "";
            await client.messageFlagsAdd(String(uid), ["\\Seen"], { uid: true });
            if (folder === "spam") await client.messageMove(String(uid), "INBOX", { uid: true });
            out.push({ folder, from, subject: p.subject || "", messageId: p.messageId || "", token, isReply: Boolean(p.inReplyTo) });
          }
        } finally { lock.release(); }
      }
    } finally { await client.logout().catch(() => {}); }
    return out;
  }

  close() { try { this.transport && this.transport.close(); } catch (e) { /* ignore */ } this.transport = null; }
}

async function parseIncoming(p) {
  let body = p.text || "";
  // Bounce notices carry the failed address inside an attached delivery-status part.
  for (const a of p.attachments || []) {
    if (/^(message\/|text\/rfc822)/.test(a.contentType || "") && a.content) body += "\n" + a.content.toString("utf8", 0, 8000);
  }
  const fresh = freshReply(p.text || "");
  // Auto-responders announce themselves in headers (RFC 3834 and the common vendor ones): no person wrote this.
  const hdr = (k) => String(p.headers && p.headers.get(k) || "").toLowerCase();
  const auto = (hdr("auto-submitted") && hdr("auto-submitted") !== "no") || Boolean(hdr("x-autoreply") || hdr("x-autorespond") || hdr("x-auto-response-suppress")) || /auto_reply|auto-reply/.test(hdr("precedence"));
  const from = p.from && p.from.value && p.from.value[0] ? p.from.value[0] : {};
  return {
    from: String(from.address || "").toLowerCase(),
    from_raw: p.from ? p.from.text : "",
    subject: p.subject || "",
    in_reply_to: p.inReplyTo || "",
    references: Array.isArray(p.references) ? p.references.join(" ") : p.references || "",
    body: body.slice(0, 8000),
    fresh: fresh.slice(0, 3000),
    auto,
  };
}

module.exports = { Mailbox, passwordFor, parseIncoming };
