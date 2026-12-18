// Service pages. Primary keyword noted above each page.
module.exports = [
  // ---- The six core services (see MAIN_SERVICES in build.js) ----
  // Primary: "custom software development" · Secondary: "custom software for small business", "internal tools development", "SaaS development company"
  {
    path: "/services/software-development",
    type: "service",
    serviceName: "Custom software development",
    title: "Custom Software Development for Growing Businesses | WebersLink",
    description: "Custom software, internal tools, customer portals and SaaS products with AI built in. Designed, built and looked after by one in-house team, for businesses in the US, UK and Europe.",
    kicker: "Software development",
    h1: "Custom software that fits <em>how you actually work.</em>",
    lead: "Internal tools, customer portals, dashboards, integrations and SaaS products, built by the same team that keeps them running after launch.",
    card: { title: "Software Development", blurb: "Custom software, internal tools and SaaS products with AI built in." },
    crumbs: [["Services", "/services/"]],
    related: ["/services/ai-automation", "/services/app-development", "/services/forward-deployed-engineers", "/work/"],
    body: `
<h2>When off-the-shelf software stops fitting</h2>
<p>Most businesses outgrow spreadsheets and generic tools. Data is copied by hand between systems, tools almost fit but not quite, and key processes live in one person's head. <strong>Custom software</strong> replaces that patchwork with one system built around the way your business really works.</p>

<h2>What we build</h2>
<ul>
  <li><strong>Internal tools and dashboards</strong>: operations, reporting, approvals and scheduling in one place.</li>
  <li><strong>Customer portals</strong>: logins where clients see their documents, orders or job status.</li>
  <li><strong>SaaS products and MVPs</strong>: a first working version you can put in front of real users, then improve.</li>
  <li><strong>Integrations and APIs</strong>: connect your CRM, accounting, email, payment and booking systems so data moves on its own.</li>
  <li><strong>Back-office systems</strong> that replace spreadsheets and shared inboxes.</li>
  <li><strong>Modernising an old system</strong> step by step, without a risky big-bang rewrite.</li>
</ul>

<h2>In demand right now</h2>
<ul>
  <li><strong>AI inside your software.</strong> Assistants, search over your own documents, document reading and smart suggestions inside the tools your team already uses. AI features are fast becoming a standard part of new software projects.</li>
  <li><strong>Integrations over new tools.</strong> Most businesses don't need another app; they need the ones they have to talk to each other.</li>
  <li><strong>Security and privacy by default.</strong> Sensible access rules, backups and monitoring from the first release.</li>
</ul>

<div class="callout"><i>🛠️</i><div><strong>We build and run our own products.</strong> Our <a href="/work/outreach-engine">Outreach Engine</a> and <a href="/work/ai-assistant">AI assistant</a> were designed, built and are looked after by our team, with automated tests behind every change. Client projects get the same care.</div></div>

<h2>How a software project works</h2>
<ol>
  <li><strong>Free 20-minute call</strong> about the problem, who will use the software and what it connects to.</li>
  <li><strong>A written scope and plan</strong>, as a fixed price for a defined scope or a monthly team.</li>
  <li><strong>Built in small steps</strong> you can try as we go, so surprises come early, not at the end.</li>
  <li><strong>Launch and look after it</strong>: hosting, monitoring, fixes and improvements by the people who built it.</li>
</ol>

<h2>Pricing</h2>
<p>Software projects are quoted after a free call. You own the code, accounts and data from day one.</p>
`,
    faqs: [
      ["Do we own the code?", "Yes. Code, accounts and data are set up in your name or handed over to you, so you are never locked in."],
      ["Can you add AI to software we already have?", "Yes. We start by looking at what you have and where AI would save time, such as answering questions from your documents or reading incoming emails and forms, then add it in small, testable steps."],
      ["How long does a project take?", "It depends on the scope. A focused tool can be ready much sooner than a full platform, and we agree the stages with you on the call."],
      ["Do you build SaaS products?", "Yes. We have designed and built our own software products, and we can take your idea from first working version to launch."],
    ],
  },

  // Primary: "mobile app development" · Secondary: "iOS and Android app development", "cross-platform app development", "AI app development"
  {
    path: "/services/app-development",
    type: "service",
    serviceName: "Mobile app development",
    title: "Mobile App Development for iOS and Android | WebersLink",
    description: "iOS and Android app development for customers and staff: one codebase where it makes sense, AI features built in, and a team that stays after launch. For businesses in the US, UK and Europe.",
    kicker: "App development",
    h1: "Mobile apps your customers <em>keep on their phone.</em>",
    lead: "iOS and Android apps for customers and staff: one codebase where it makes sense, AI features built in, and a team that looks after the app after launch.",
    card: { title: "App Development", blurb: "iOS and Android apps for customers and staff, with AI features built in." },
    crumbs: [["Services", "/services/"]],
    related: ["/services/software-development", "/services/ai-automation", "/services/web-design", "/services/forward-deployed-engineers"],
    body: `
<h2>An app is worth building when people come back to it</h2>
<p>A website brings people in; an app is for the customers and staff who use something again and again. Booking, ordering, account areas, job lists and loyalty programmes all work better on the home screen of a phone. We build the app, connect it to your systems and look after it once it is in the stores.</p>

<h2>What we build</h2>
<ul>
  <li><strong>Customer apps</strong>: bookings, orders, accounts, notifications and loyalty.</li>
  <li><strong>Staff and field apps</strong>: job lists, checklists, forms and photos, working on a phone.</li>
  <li><strong>Companion apps</strong> for an existing website or software product.</li>
  <li><strong>MVPs</strong>: a first version to test an idea with real users before you invest more.</li>
  <li><strong>Apps with AI</strong>: an assistant, smart search or summaries inside the app.</li>
</ul>

<h2>In demand right now</h2>
<ul>
  <li><strong>One codebase for iOS and Android.</strong> Cross-platform tools such as Flutter and React Native now handle most business apps, so you pay to build once instead of twice.</li>
  <li><strong>AI features inside the app.</strong> Assistants and smart suggestions are becoming a standard request for new apps.</li>
  <li><strong>Privacy first.</strong> Collect only what the app needs, store it safely and ask for consent clearly.</li>
</ul>
<p>Some apps still call for fully native code, such as games or apps that rely heavily on phone hardware. We'll tell you honestly which approach suits yours.</p>

<h2>How an app project works</h2>
<ol>
  <li><strong>Free 20-minute call</strong> about who the app is for and what it must do first.</li>
  <li><strong>Design</strong>: screens you can click through before anything is built.</li>
  <li><strong>Build</strong> in small steps, with a test version you can install on your own phone.</li>
  <li><strong>Release</strong>: we prepare and submit the app to the App Store and Google Play, then keep it updated.</li>
</ol>

<h2>Pricing</h2>
<p>App projects are quoted after a free call, as a fixed price for a defined first version or as a monthly team. You own the code and the store accounts.</p>
`,
    faqs: [
      ["Do I need both an iOS and an Android app?", "Not always. If your customers use both, a cross-platform build usually gives you both from one codebase. If they all use one platform, we can start there."],
      ["Do you publish the app to the App Store and Google Play?", "Yes. We prepare the listing and submit the app, and you own the developer accounts."],
      ["Can you build an app for a website or system we already have?", "Yes. We connect the app to your existing website, database or software through its API, so you don't start from scratch."],
      ["Can the app include an AI assistant?", "Yes. An assistant that answers questions from your own information, or smart search and summaries, can be built into the app."],
    ],
  },

  // Primary: "AI automation for business" · Secondary: "AI agents for business", "AI receptionist", "AI chatbot and voice agent development"
  {
    path: "/services/ai-automation",
    type: "service",
    serviceName: "AI automation and AI agents",
    title: "AI Automation: AI Agents That Answer, Book and Follow Up | WebersLink",
    description: "AI automation for business: AI chat and voice agents, knowledge assistants and AI workflows that answer customers, book jobs and update your systems, with a person stepping in when it matters.",
    kicker: "AI automation",
    h1: "AI that does the work, <em>and hands over to you.</em>",
    lead: "AI agents that answer customers, book appointments, read documents and update your systems, with a person stepping in whenever it matters.",
    card: { title: "AI Automation", blurb: "AI agents that answer, book and follow up, with a person stepping in when it matters." },
    crumbs: [["Services", "/services/"]],
    related: ["/services/ai-voice-agents", "/services/ai-chatbots", "/offers/knowledge-assistant", "/services/automation"],
    body: `
<h2>From trying AI tools to using AI at work</h2>
<p>Many businesses have tried an AI tool. Far fewer have AI doing real work every day: answering the 11 PM enquiry, reading the incoming invoice or telling a new hire what the policy is. <strong>AI automation</strong> is the step in between: AI connected to your website, calendar, CRM and documents, with clear rules and a person who takes over the hard cases.</p>

<h2>What we build</h2>
<ul>
  <li><strong><a href="/services/ai-chatbots">AI chat agents</a></strong> for your website and WhatsApp: they answer questions, qualify visitors and book appointments.</li>
  <li><strong><a href="/services/ai-voice-agents">AI voice agents and receptionists</a></strong> that answer the phone, take messages and book jobs.</li>
  <li><strong><a href="/offers/knowledge-assistant">Knowledge assistants</a></strong> trained on your price lists, policies and procedures, so your team and customers get answers from your own documents.</li>
  <li><strong><a href="/offers/ai-workflow-agents">AI workflow agents</a></strong> that read emails, forms and PDFs, update your CRM and calendar and hand over to a person with the full context.</li>
  <li><strong><a href="/offers/ai-team-rollout">AI rollout for teams</a></strong>: finding where AI saves time and making sure your team uses it safely.</li>
</ul>

<h2>In demand right now</h2>
<ul>
  <li><strong>AI agents that answer and book.</strong> Small businesses are moving from experimenting with AI to using agents for customer service, scheduling and follow-up.</li>
  <li><strong>AI receptionists and voice agents.</strong> Answering the phone on the first ring, around the clock, is one of the most common uses of voice AI.</li>
  <li><strong>Assistants that know your own documents.</strong> Answers that come from your price lists and procedures, not guesses from the internet.</li>
  <li><strong>A person stays in control.</strong> Many owners are cautious about giving AI full autonomy, so we build in hand-over rules and review steps.</li>
</ul>

<h2>How we build AI you can trust</h2>
<ul>
  <li>The assistant tells people it is an AI, and links to your privacy policy.</li>
  <li>It answers only from your information and says so when it doesn't know, instead of inventing prices or promises.</li>
  <li>It hands over to a person, with the whole conversation, whenever it is unsure or the customer asks.</li>
  <li>Usage limits and fallbacks, so it never leaves a customer stuck.</li>
</ul>
<p>It is the approach behind our own <a href="/work/ai-assistant">AI assistant</a> on this website.</p>

<h2>Pricing</h2>
<p>An AI chat assistant is part of our Lead System. Phone agents and stand-alone AI projects are quoted after a free call, because call volume and integrations differ from business to business.</p>
`,
    faqs: [
      ["What is the difference between AI automation and regular automation?", "Regular automation follows fixed rules: when a form arrives, do these steps. AI automation adds judgement for messy inputs, such as understanding a question, reading an email or a PDF, and writing a reply. We often combine both."],
      ["Will the AI say wrong things to my customers?", "We train it only on your information, tell it what it must never promise, and have it hand over to a person when it is unsure. We test it with real questions before it goes live."],
      ["Can it work in our CRM and calendar?", "Yes. Agents can read from and write to common CRMs, calendars, email and spreadsheets, and we confirm what your setup supports on the first call."],
      ["Do I need technical knowledge?", "No. We set it up, explain it in plain English and look after it afterwards."],
    ],
  },

  // Primary: "web design for small business" · Secondary: "small business website design", "website design for service businesses", "conversion-focused web design"
  {
    path: "/services/web-design",
    type: "service",
    serviceName: "Small business website design",
    offerFrom: "1490",
    title: "Web Development for Small Businesses That Books Clients | WebersLink",
    description: "Web development for small and service businesses in the US and Europe: fast, mobile-first websites, online stores and web apps built to turn visitors into booked calls. From $1,490.",
    kicker: "Web development",
    h1: "Web development for small businesses that <em>actually books clients.</em>",
    lead: "Fast, mobile-first websites for service businesses in the US and Europe — designed around one goal: turning visitors into enquiries and booked calls.",
    card: { title: "Web Development", blurb: "Fast websites, online stores and web apps built to turn visitors into enquiries." },
    crumbs: [["Services", "/services/"]],
    related: ["/services/software-development", "/services/app-development", "/services/website-redesign", "/blog/small-business-website-cost"],
    body: `
<h2>A website should be your best salesperson</h2>
<p>Most small business websites are digital brochures: they look fine, list some services and wait. Visitors land, scroll and leave — and you never know they were there. Our <strong>small business web design</strong> starts from the opposite direction: what does a visitor need to see, in what order, to trust you enough to get in touch?</p>
<p>That means a clear headline that says who you help and what result you deliver, proof near the top (reviews, real projects, credentials), obvious next steps on every screen, and forms that take less than a minute to complete.</p>

<h2>What's included in every website</h2>
<ul>
  <li><strong>Custom design</strong> in Figma, approved by you before anything is built — no recycled templates.</li>
  <li><strong>Mobile-first build</strong>. Most service enquiries now start on a phone, so we design for thumbs first.</li>
  <li><strong>Speed</strong>: optimised images, minimal scripts and good hosting. We aim for green Core Web Vitals, which Google uses as a ranking signal.</li>
  <li><strong>Conversion elements</strong>: click-to-call, quote and booking forms, sticky calls-to-action, WhatsApp or SMS buttons.</li>
  <li><strong>On-page SEO</strong>: page titles, meta descriptions, headings, schema markup, sitemap and Google Search Console setup.</li>
  <li><strong>GDPR-ready</strong> privacy policy, consent on forms and privacy-friendly analytics for EU and UK visitors.</li>
  <li><strong>Training</strong> so your team can update text, photos and blog posts without calling us.</li>
</ul>

<h2>In demand right now</h2>
<ul>
  <li><strong>Speed.</strong> Fast pages and good Core Web Vitals are now the baseline for being found and for keeping visitors.</li>
  <li><strong>Online stores.</strong> WooCommerce stores with product variations, fast checkout and WhatsApp ordering. See <a href="/services/ecommerce">e-commerce</a>.</li>
  <li><strong>An AI assistant on the site.</strong> Answers questions, qualifies visitors and books calls around the clock. See <a href="/services/ai-automation">AI automation</a>.</li>
  <li><strong>Web apps and portals</strong> for customers who need logins, dashboards or bookings. See <a href="/services/software-development">software development</a>.</li>
</ul>

<h2>WordPress or custom code?</h2>
<p>We build both. WordPress with Elementor suits businesses that want to edit every page themselves and add plugins over time. A lightweight custom build suits businesses that care most about speed, security and low maintenance. We'll recommend one on your strategy call — and explain why. Read our <a href="/blog/wordpress-vs-custom-website">WordPress vs custom website guide</a> for the full comparison.</p>

<div class="callout"><i>💡</i><div><strong>Proof, not promises.</strong> We've shipped 50+ websites, including <a href="https://bcidesignbuild.com/" target="_blank" rel="noopener">Baladez Construction</a> in Houston and <a href="https://senjoeycollectivellc.com/" target="_blank" rel="noopener">Senjoey Collective</a> in Massachusetts.</div></div>

<h2>How a website project works</h2>
<ol>
  <li><strong>Strategy call</strong> — your goals, your customers, your competitors. You get a fixed quote.</li>
  <li><strong>Design</strong> — homepage and key pages in Figma. You comment, we refine.</li>
  <li><strong>Build</strong> — development, forms, integrations, SEO setup and testing on real devices.</li>
  <li><strong>Launch</strong> — domain, hosting, redirects from your old site, analytics and Search Console.</li>
  <li><strong>Support</strong> — 30 days of fixes on one-time websites; ongoing management on monthly plans.</li>
</ol>

<h2>Pricing</h2>
<p>A website you own outright starts at <strong>$1,490</strong> one-time for up to 5 custom pages. Most clients choose the <strong>Lead System</strong> — <strong>$490/month</strong> plus a $1,490 setup — which adds up to 10 pages, hosting and maintenance, an AI assistant, online booking, automatic follow-up and review requests. See <a href="/offers/">all packages</a>, or read <a href="/blog/small-business-website-cost">how much a small business website costs in 2026</a>.</p>
`,
    faqs: [
      ["How much does a small business website cost?", "A website you own outright starts at $1,490 one-time for up to 5 pages. Our Lead System — website plus AI assistant, booking and follow-up, hosted and managed — is $490/month plus a $1,490 setup."],
      ["How long does it take to build a website?", "Most websites and Lead Systems go live in 2–3 weeks, depending on how quickly content and feedback come back."],
      ["Do you work with businesses outside Pakistan?", "Yes — almost all of our clients are in the US, UK and Europe. We schedule calls in your time zone and reply within 24 hours."],
      ["Will my website rank on Google?", "Every site ships with technical and on-page SEO done properly. Ranking for competitive terms also takes content and links over time — our <a href=\"/services/seo\">SEO service</a> handles that."],
    ],
  },

  // Primary: "AI chatbot for small business" · Secondary: "AI chatbot for website", "chatbot that books appointments", "AI receptionist for small business"
  {
    path: "/services/ai-chatbots",
    type: "service",
    serviceName: "AI chatbot for small business websites",
    title: "AI Chatbot for Small Business Websites | WebersLink",
    description: "Custom AI chatbots for small business websites and WhatsApp. Answers questions 24/7, qualifies leads and books appointments into your calendar. US & EU businesses.",
    kicker: "AI chatbots & assistants",
    h1: "An AI chatbot for your website that <em>books appointments 24/7.</em>",
    lead: "A custom AI assistant trained on your business — it answers questions instantly, qualifies every lead and books calls into your calendar while you work.",
    card: { title: "AI Chatbots for Small Business", blurb: "AI assistants for your website and WhatsApp that answer, qualify and book leads 24/7." },
    crumbs: [["Services", "/services/"]],
    related: ["/services/automation", "/blog/ai-chatbot-cost", "/blog/speed-to-lead", "/industries/contractors"],
    body: `
<h2>Why small businesses are adding AI chatbots</h2>
<p>Enquiries don't arrive between 9 and 5. They arrive at 10pm, on Sundays and while you're on a job. Research on lead response time consistently shows that the first business to reply wins most of the work — and that replying within minutes, not hours, multiplies your chances of reaching the lead (see our <a href="/blog/speed-to-lead">speed-to-lead guide</a>).</p>
<p>An <strong>AI chatbot for your small business website</strong> closes that gap. It replies in seconds, answers the same questions you answer every day, collects the details you need and puts qualified leads straight into your calendar.</p>

<h2>What your AI assistant can do</h2>
<ul>
  <li><strong>Answer questions</strong> about services, pricing ranges, service areas, opening hours and process — in your tone of voice.</li>
  <li><strong>Qualify leads</strong> by asking the questions you'd ask: job type, location, budget, timeline.</li>
  <li><strong>Book appointments</strong> directly into Google Calendar, Outlook, Cal.com or Calendly.</li>
  <li><strong>Hand over to a human</strong> when it should — with the full conversation, so nobody repeats themselves.</li>
  <li><strong>Work on WhatsApp and email</strong>, not just your website.</li>
  <li><strong>Send every lead to your CRM</strong> or inbox, tagged and ready to follow up.</li>
</ul>

<h2>Custom-built, not a generic widget</h2>
<p>Off-the-shelf chatbot tools are a good start, but they need setting up properly to be useful. We train your assistant on your real services, prices and FAQs, write guardrails so it never invents answers, connect it to your calendar and CRM, and test it against the questions your customers actually ask. Then we review conversations after launch and keep improving it.</p>

<div class="callout"><i>🔒</i><div><strong>Privacy first.</strong> For EU and UK businesses we configure consent, data retention and a clear privacy notice, and choose AI providers that offer appropriate data-processing terms.</div></div>

<h2>Who it's for</h2>
<p>AI assistants work best for businesses that get repeat questions and book appointments: contractors and home services, clinics, consultants, agencies, real estate, and e-commerce stores answering product and delivery questions.</p>

<h2>Pricing</h2>
<p>An AI assistant is included in our <strong>Lead System</strong> ($490/month + $1,490 setup), together with your website, booking and follow-up — and we tune it every month. If you already have a website, we can add an assistant on its own — book a call for a fixed quote. Ongoing AI usage costs are usually modest for small businesses; we explain them up front. Read <a href="/blog/ai-chatbot-cost">how much an AI chatbot costs</a> for typical ranges.</p>
`,
    faqs: [
      ["Will the chatbot give wrong answers?", "We train it only on your approved information and add rules so it says \"let me get a human\" rather than guessing. We test it before launch and review real conversations afterwards."],
      ["Can it book appointments into my calendar?", "Yes. It can check availability and book into Google Calendar, Outlook, Cal.com or Calendly, and send confirmations."],
      ["Does it work on WhatsApp?", "Yes — the same assistant can answer on your website, WhatsApp Business and email."],
      ["Do I need a new website to add an AI chatbot?", "No. We can add an assistant to most existing websites, including WordPress, Wix, Squarespace and Shopify."],
    ],
  },

  // Primary: "business process automation" · Secondary: "workflow automation for small business", "lead follow-up automation", "CRM automation"
  {
    path: "/services/automation",
    type: "service",
    serviceName: "Business workflow automation",
    title: "Business Automation: Workflows That Run Themselves | WebersLink",
    description: "Business and workflow automation: connect your website, email, CRM, calendar and spreadsheets so follow-ups, data entry and reports happen on their own. Built and looked after by one in-house team.",
    kicker: "Automation",
    h1: "Automation that <em>runs your repetitive work.</em>",
    lead: "We connect your website, email, CRM, calendar, spreadsheets and accounting so data moves, follow-ups go out and reports arrive without anyone doing it by hand.",
    card: { title: "Automation", blurb: "Workflows that move data, send follow-ups and build reports without anyone doing it by hand." },
    crumbs: [["Services", "/services/"]],
    related: ["/services/ai-automation", "/blog/business-automation-examples", "/blog/zapier-vs-custom-automation", "/blog/speed-to-lead"],
    body: `
<h2>Where the hours go</h2>
<p>In most small businesses, a surprising part of the week goes on copying details from an email into a spreadsheet, chasing a quote, sending the same reminder and building the same report. <strong>Business automation</strong> takes those jobs off your team, so people spend their time on customers and decisions.</p>

<h2>Automations we build most often</h2>
<ul>
  <li><strong>Lead response and follow-up</strong>: an instant reply to every enquiry, gentle reminders on days 1, 3 and 7, and quote chasers, stopping the moment the lead replies.</li>
  <li><strong>CRM sync</strong>: every lead lands in HubSpot, Pipedrive, Zoho, Airtable, Notion or Google Sheets with its source.</li>
  <li><strong>Quotes, invoices and onboarding</strong>: documents created, sent and filed without retyping.</li>
  <li><strong>Reminders and reviews</strong>: appointment reminders by email, SMS or WhatsApp, and review requests after a job.</li>
  <li><strong>Data entry</strong> from emails, forms and PDFs into the systems you already use.</li>
  <li><strong>Reporting</strong>: a weekly summary of leads, sources, bookings and sales in your inbox.</li>
</ul>

<h2>In demand right now</h2>
<ul>
  <li><strong>Visual workflow tools first.</strong> Tools such as n8n, Make and Zapier are the usual starting point, and custom code takes over when you outgrow them.</li>
  <li><strong>Automations with an AI step.</strong> Sorting incoming emails, summarising long threads or drafting a reply for a person to approve. See <a href="/services/ai-automation">AI automation</a>.</li>
  <li><strong>Start with one painful process.</strong> The best first automation is the repetitive job that your team dislikes most.</li>
</ul>

<h2>Tools we work with</h2>
<p>We use reliable, well-supported tools (Zapier, Make, n8n, native CRM workflows and custom code through APIs where needed) and pick the simplest option that does the job. You own every account and every automation. Read our guide to <a href="/blog/zapier-vs-custom-automation">Zapier and Make versus custom automation</a>.</p>

<div class="callout"><i>⚡</i><div><strong>Start small.</strong> Most clients start with an instant reply and a three-step follow-up. It takes days to set up and is usually the single biggest win.</div></div>

<h2>Pricing</h2>
<p>Lead automation is included in our Lead System. Stand-alone automation projects are quoted after a short call.</p>
`,
    faqs: [
      ["Which CRM should I use?", "If you don't have one yet, we'll recommend one based on your team size and budget, often HubSpot's free CRM, Pipedrive or a simple Airtable base."],
      ["Do automated follow-ups feel spammy?", "Not when they're written well. We write short, personal messages in your voice and stop the sequence as soon as the lead replies or books."],
      ["Can you automate WhatsApp messages?", "Yes, using the WhatsApp Business Platform with approved message templates."],
      ["Should I use Zapier, Make, n8n or custom code?", "It depends on the volume, the apps involved and how much control you need. We recommend the simplest option that does the job and explain why on the call."],
    ],
  },

  // Primary: "SEO for service businesses" · Secondary: "local SEO for contractors", "small business SEO services"
  {
    path: "/services/seo",
    type: "service",
    serviceName: "SEO for service businesses",
    offerFrom: "990",
    title: "SEO for Service Businesses & Contractors | WebersLink",
    description: "SEO for service businesses and contractors in the US and Europe: technical SEO, local SEO, Google Business Profile, content and links that bring in enquiries.",
    kicker: "SEO & marketing",
    h1: "SEO for service businesses that want <em>calls, not just clicks.</em>",
    lead: "Technical SEO, local SEO and helpful content that put you in front of people already searching for what you do — and a website that turns them into enquiries.",
    card: { title: "SEO for Service Businesses", blurb: "Technical, local and content SEO focused on enquiries — not vanity traffic." },
    crumbs: [["Services", "/services/"]],
    related: ["/services/web-design", "/industries/contractors", "/blog/website-not-generating-leads", "/blog/contractor-website-checklist"],
    body: `
<h2>Ranking only matters if it brings enquiries</h2>
<p>We don't chase traffic for its own sake. Our <strong>SEO for service businesses</strong> targets the searches your customers make when they're ready to hire — "kitchen remodeler near me", "emergency plumber [city]", "accounting firm for small business" — and makes sure the page they land on converts.</p>

<h2>What our SEO covers</h2>
<ul>
  <li><strong>Technical SEO</strong> — site speed, Core Web Vitals, crawlability, indexing, redirects, structured data and sitemaps.</li>
  <li><strong>Local SEO</strong> — Google Business Profile optimisation, location and service-area pages, consistent business listings (NAP) and review strategy.</li>
  <li><strong>Keyword research</strong> — finding the high-intent searches your competitors are missing.</li>
  <li><strong>Service pages</strong> — one focused page per service, which consistently outperforms a single combined "services" page.</li>
  <li><strong>Content</strong> — helpful guides that answer the questions customers ask before they buy.</li>
  <li><strong>Links</strong> — earning mentions from relevant directories, partners, suppliers and local publications. No spammy link schemes.</li>
  <li><strong>Reporting</strong> — monthly rankings, traffic, enquiries and what we're doing next, in plain English.</li>
</ul>

<h2>How long does SEO take?</h2>
<p>Technical fixes can show results in weeks. Ranking for competitive terms usually takes 3–6 months of consistent work, longer in crowded markets. Anyone promising guaranteed #1 rankings is guessing — we'll show you realistic targets on your strategy call.</p>

<div class="callout"><i>📍</i><div><strong>Local businesses:</strong> your Google Business Profile often drives more calls than your website. We optimise both together.</div></div>

<h2>Pricing</h2>
<p>Ongoing local SEO is part of our <strong>Growth Engine</strong> plan — <strong>$990/month</strong> plus setup, month-to-month. Every <a href="/services/web-design">website we build</a> also ships with on-page and technical SEO done properly from day one.</p>
`,
    faqs: [
      ["Can you guarantee first-page rankings?", "No honest agency can — Google's results depend on competition and many factors outside anyone's control. We guarantee the work: technical fixes, content and links, with transparent monthly reporting."],
      ["Do you do local SEO for businesses in the US and UK?", "Yes. We optimise Google Business Profiles, build location and service-area pages and manage listings for businesses across the US, UK and Europe."],
      ["Is there a minimum contract?", "No. Our plans are month-to-month and you can cancel anytime."],
    ],
  },

  // Primary: "WooCommerce development" · Secondary: "WooCommerce store design", "ecommerce website for small business"
  {
    path: "/services/ecommerce",
    type: "service",
    serviceName: "WooCommerce development",
    title: "WooCommerce Development & Store Design | WebersLink",
    description: "WooCommerce store design and development for small brands: product variations, payments, WhatsApp ordering, fast checkout and SEO. See our live store work.",
    kicker: "E-commerce",
    h1: "WooCommerce development for stores that <em>need to sell, not just look good.</em>",
    lead: "Fast, easy-to-manage WooCommerce stores with clean product pages, smooth checkout and the integrations small brands actually need.",
    card: { title: "WooCommerce & E-commerce", blurb: "WooCommerce stores with fast checkout, product variations and WhatsApp ordering." },
    crumbs: [["Services", "/services/"]],
    related: ["/services/web-design", "/services/ai-chatbots", "/blog/wordpress-vs-custom-website", "/services/seo"],
    body: `
<h2>Online stores built around how your customers buy</h2>
<p>We design and build <strong>WooCommerce stores</strong> for small and growing brands — from a 20-product catalogue to stores with complex product variations. You get a store your team can run day to day, without a developer on call.</p>

<h2>What we build</h2>
<ul>
  <li><strong>Custom store design</strong> with clear product pages, filters and trust signals.</li>
  <li><strong>Product variations</strong> — sizes, colours, lens types, bundles — set up so stock and pricing stay correct.</li>
  <li><strong>Payments</strong> with Stripe, PayPal, Apple Pay / Google Pay and local options.</li>
  <li><strong>WhatsApp ordering</strong> and chat for customers who prefer to message.</li>
  <li><strong>Shipping, tax and VAT</strong> rules for the US, UK and EU.</li>
  <li><strong>Speed and SEO</strong> — optimised images, caching, product schema and clean category structures.</li>
  <li><strong>Email automation</strong> — abandoned cart, order updates and review requests.</li>
</ul>

<div class="callout"><i>🛍️</i><div><strong>Case study:</strong> <a href="https://sharjahoptical.online/" target="_blank" rel="noopener">Sharjah Optical</a> — a full WooCommerce eyewear store with product variations and one-tap WhatsApp ordering that has held up under real traffic.</div></div>

<h2>WooCommerce or Shopify?</h2>
<p>WooCommerce gives you full ownership, no platform transaction fees and unlimited flexibility, and it pairs with a WordPress content site for SEO. Shopify is simpler to host and maintain. We'll recommend the right one for your catalogue, team and budget on a free call.</p>
`,
    faqs: [
      ["How much does a WooCommerce store cost?", "Stores are quoted individually after a short call, based on your catalogue size and features."],
      ["Can you migrate my store from another platform?", "Yes — we can migrate products, customers and orders from Shopify, Wix and other platforms, with redirects to protect your SEO."],
      ["Can I manage products myself?", "Yes. We hand over a store your team can update, with a short training session and written guide."],
    ],
  },

  // Primary: "website redesign services" · Secondary: "website redesign for small business", "redesign my website"
  {
    path: "/services/website-redesign",
    type: "service",
    serviceName: "Website redesign",
    offerFrom: "1490",
    title: "Website Redesign Services for Small Businesses | WebersLink",
    description: "Website redesign for small businesses with outdated or underperforming sites. We audit first, keep what works, protect your SEO and rebuild for speed and conversions.",
    kicker: "Website redesign",
    h1: "Website redesign that keeps your SEO and <em>fixes what's not working.</em>",
    lead: "Your current site is dated, slow or just not bringing in enquiries. We audit it, keep what works and rebuild it on a faster, conversion-focused foundation.",
    card: { title: "Website Redesign", blurb: "Modernise an outdated site without losing your Google rankings." },
    crumbs: [["Services", "/services/"]],
    related: ["/services/web-design", "/blog/website-not-generating-leads", "/services/seo", "/blog/wordpress-vs-custom-website"],
    body: `
<h2>Signs it's time for a redesign</h2>
<ul>
  <li>Visitors arrive but rarely call, book or fill in a form.</li>
  <li>The site looks dated next to your competitors — or embarrassing on a phone.</li>
  <li>Pages take more than a few seconds to load.</li>
  <li>You can't update it yourself, or every change costs you money.</li>
  <li>Your services, pricing or positioning have changed and the site hasn't.</li>
</ul>

<h2>Our redesign process: audit first</h2>
<p>A redesign shouldn't throw away what already works. Before we design anything we review your analytics, Search Console data, top pages, keywords and conversion paths. Then we keep the content and URLs that earn traffic, fix what's holding you back and rebuild around a clear path to enquiry.</p>
<ol>
  <li><strong>Audit</strong> — traffic, rankings, speed, UX and conversion review.</li>
  <li><strong>Plan</strong> — sitemap, page structure and a URL redirect map.</li>
  <li><strong>Design &amp; build</strong> — new design in Figma, then a fast, mobile-first build.</li>
  <li><strong>Migrate</strong> — content, images, redirects and tracking.</li>
  <li><strong>Launch &amp; monitor</strong> — we watch rankings and fix any issues in the weeks after launch.</li>
</ol>

<div class="callout"><i>🛡️</i><div><strong>Protecting your rankings:</strong> every old URL gets a 301 redirect to its new home, so the Google trust your site has built carries over.</div></div>

<h2>Not sure what's wrong with your current site?</h2>
<p>Start with a <a href="/#audit">free website audit</a>: we'll record a short video showing the biggest issues costing you enquiries.</p>
`,
    faqs: [
      ["Will a redesign hurt my Google rankings?", "Not if it's done properly. We map and redirect every old URL, keep content that ranks and monitor Search Console after launch."],
      ["Can you redesign my site on the same platform?", "Yes. We can redesign on your existing WordPress, or move you to a faster platform if that's the better option."],
      ["How much does a website redesign cost?", "Redesigns start at $1,490 one-time for up to 5 pages, or are included in the Lead System setup — with a fixed quote after the audit."],
    ],
  },
  // Primary: "AI voice agent for small business" · Secondary: "AI receptionist", "AI phone answering service", "AI call answering"
  {
    path: "/services/ai-voice-agents",
    type: "service",
    serviceName: "AI voice and chat agents for business",
    title: "AI Voice Agents & AI Receptionist for Business | WebersLink",
    description: "An AI receptionist that answers your phone calls, website chat and WhatsApp 24/7, answers questions about your services and books appointments into your calendar. For businesses in the US, UK and Europe.",
    kicker: "AI voice & chat agents",
    h1: "An AI receptionist that <em>answers every call, day or night.</em>",
    lead: "Our AI agents pick up your phone, website chat and WhatsApp in a natural voice, answer questions about your services and book the appointment. When a person is needed, they hand over to you.",
    card: { title: "AI Voice & Chat Agents", blurb: "An AI receptionist for your phone, website chat and WhatsApp that answers and books 24/7." },
    crumbs: [["Services", "/services/"]],
    related: ["/services/ai-chatbots", "/services/automation", "/blog/speed-to-lead", "/blog/ai-chatbot-cost"],
    body: `
<h2>Every missed call is a customer calling someone else</h2>
<p>Calls come in while you're with a customer, on a job, or asleep. Most callers won't leave a voicemail. They simply ring the next business on Google. An <strong>AI voice agent</strong> answers every call within a ring or two, in a calm, natural voice, and does what a good receptionist does: answers the question, takes the details and books the appointment.</p>

<figure class="svc-fig svc-fig-split">
  <img src="/images/ai-assistant-chat.webp" alt="The WebersLink AI assistant chat window answering a question about a roof leak and offering two appointment times" width="760" height="1200" loading="lazy">
  <figcaption><strong>The real WebersLink AI assistant</strong>, the same technology we build for clients, shown with an example conversation. The voice agent works the same way on the phone.</figcaption>
</figure>

<h2>What your AI agent does</h2>
<ul>
  <li><strong>Answers phone calls 24/7</strong> in a natural voice, in your business name, with no hold music.</li>
  <li><strong>Chats on your website and WhatsApp</strong> using the same knowledge, so every channel gives the same answer.</li>
  <li><strong>Answers real questions</strong> about your services, prices, areas, opening hours and process, trained only on information you approve.</li>
  <li><strong>Books appointments</strong> into Google Calendar, Outlook, Cal.com or Calendly, and sends the customer a confirmation.</li>
  <li><strong>Hands over to a person</strong> for urgent jobs, complaints or anything outside its rules, with a summary so nobody repeats themselves.</li>
  <li><strong>Sends you every call</strong>: a short summary, the caller's details and the recording or transcript, straight to your inbox or CRM.</li>
</ul>

<figure class="svc-fig">
  <img src="/assets/plugins/forms-11-booking.webp" alt="An appointment picker showing a date and available time slots, with full slots crossed out" width="1200" height="720" loading="lazy">
  <figcaption><strong>Only real free times are offered.</strong> A booking step from our own WebersLink Forms plugin: full slots are crossed out, so the agent never double-books you.</figcaption>
</figure>

<h2>How we set it up</h2>
<ol>
  <li><strong>Free 20-minute call.</strong> You tell us how calls and enquiries reach you today and what a good outcome looks like.</li>
  <li><strong>We train the agent</strong> on your services, prices, FAQs and booking rules, and write clear guardrails: what it may say, and when to pass the call to you.</li>
  <li><strong>We connect it</strong> to your phone number (or a new one), website, WhatsApp, calendar and CRM.</li>
  <li><strong>We test it</strong> with real-style calls before launch, then review conversations every month and keep improving it.</li>
</ol>

<div class="callout"><i>🔒</i><div><strong>Safe by design.</strong> The agent only uses information you approve and says "let me get someone for you" rather than guessing. Callers are told they're speaking to an AI assistant. For EU and UK businesses we set up consent, data retention and a clear privacy notice.</div></div>

<h2>Who it's for</h2>
<p>Any business where the phone matters: clinics and dentists, home services and contractors, salons, law and accounting firms, property managers, agencies and e-commerce support teams. If you miss calls after hours, at lunch or when it's busy, an AI agent pays for itself quickly.</p>

<h2>Pricing</h2>
<p>An AI chat agent for your website and WhatsApp is included in our <strong>Lead System</strong> ($490/month + $1,490 setup). AI voice agents for phone calls are quoted after a free call, with one fixed price, because call volume and integrations differ from business to business.</p>
`,
    faqs: [
      ["Will callers know it's an AI?", "Yes. The agent introduces itself as an AI assistant for your business. Most callers simply care that they got a fast, useful answer and a booked time."],
      ["Can it use my existing phone number?", "Usually yes. We can forward your current number to the agent all the time, only after hours, or only when you don't pick up. We can also set up a new number."],
      ["What happens with urgent or difficult calls?", "You decide the rules. The agent can transfer the call to you, text you straight away, or take a message and promise a call-back, with a summary of what the caller needs."],
      ["Which languages does it speak?", "English by default. Other languages, such as Spanish, German, French or Arabic, can be added for your customers."],
      ["How long does setup take?", "Most agents are live in one to two weeks, depending on how quickly we get your service details and access to your calendar and phone system."],
    ],
  },
  // Primary: "in-house development team" · Secondary: "dedicated development team", "outsourced tech team", "hire developers without hiring"
  // Primary: "forward deployed engineer" · Secondary: "forward deployed engineering services", "embedded engineers", "dedicated engineering team"
  {
    path: "/services/forward-deployed-engineers",
    type: "service",
    serviceName: "Forward deployed engineers",
    title: "Forward Deployed Engineers: Engineers Embedded in Your Business | WebersLink",
    description: "Forward deployed engineers (FDE) from WebersLink work inside your business to build and run software, web, apps, AI and automation. One dedicated team, month-to-month, for businesses in the US, UK and Europe.",
    kicker: "Forward deployed engineers",
    h1: "Engineers who work <em>inside your business.</em>",
    lead: "A forward deployed engineer (FDE) learns your processes, builds what you need around them and keeps it running: software, web, apps, AI and automation from one embedded team, month-to-month.",
    card: { title: "Forward Deployed Engineers", blurb: "Engineers embedded in your business to build and run your software, web, AI and automation. Month-to-month." },
    crumbs: [["Services", "/services/"]],
    related: ["/services/ai-automation", "/services/automation", "/services/software-development", "/offers/ai-workflow-agents"],
    body: `
<h2>What is a forward deployed engineer?</h2>
<p>The role comes from enterprise software. Instead of handing over a product and leaving, an engineer works embedded with the customer, learns the real workflow and builds around it. It has become one of the <a href="https://fortune.com/2026/09/03/forward-deployed-engineers-fast-growing-six-figure-silicon-valley-job-integrate-ai-with-customers-tech-careers-palantir/" target="_blank" rel="noopener">fastest-growing roles in AI hiring</a>, because companies want AI and software to work inside their real processes, not just in a demo.</p>
<p>Most small and growing businesses can't hire one: recruiting takes months and a salary starts before anything ships. <strong>WebersLink provides the same model as a service</strong>: a dedicated team that works inside your business like employees would, without the recruiting, payroll or management.</p>

<figure class="svc-fig svc-fig-grid">
  <img src="/images/project-outreach-dashboard.webp" alt="Outreach Engine dashboard with leads, replies and mailbox warm-up" width="1200" height="592" loading="lazy">
  <img src="/images/project-booking-dashboard.webp" alt="Booking platform staff dashboard showing a clinic's day" width="1200" height="620" loading="lazy">
  <img src="/images/project-outreach-leads.webp" alt="Outreach Engine leads table with status, next step and mailbox" width="1200" height="750" loading="lazy">
  <img src="/images/project-booking-customer.webp" alt="Booking platform customer flow: choose a person or anyone available" width="1200" height="503" loading="lazy">
  <figcaption><strong>Built and run by our team.</strong> Our Outreach Engine and Online Booking Platform: real products we designed, built and keep improving. <a href="/work/">See our work</a>.</figcaption>
</figure>

<h2>What you get</h2>
<ul>
  <li><strong>A dedicated engineer</strong> who learns your services, customers and tools, and stays on your account.</li>
  <li><strong>The whole skill set under one roof</strong>: <a href="/services/software-development">software</a>, <a href="/services/web-design">web</a>, <a href="/services/app-development">apps</a>, <a href="/services/ai-automation">AI automation</a> and <a href="/services/automation">automation</a>.</li>
  <li><strong>A shared progress board</strong> where you add requests and watch them move from "next" to "done".</li>
  <li><strong>Weekly updates</strong> in plain English: what shipped, what's next, and anything we need from you.</li>
  <li><strong>Monitoring and fixes</strong>. We look after what we build, so problems are caught before customers notice.</li>
  <li><strong>You own everything</strong>: code, accounts, content and domains are yours from day one.</li>
</ul>

<h2>What teams like yours ask us to build</h2>
<ul>
  <li>Internal tools, customer portals and dashboards</li>
  <li>AI chat and voice agents that answer and book customers</li>
  <li>Automations that move data between your CRM, email, sheets and accounting</li>
  <li>A new website or a redesign, and web apps</li>
  <li>A mobile app for customers or staff</li>
  <li>Integrations with the software you already pay for, plus ongoing improvements and fixes</li>
</ul>

<h2>FDE or consultant?</h2>
<p>A consultant advises and leaves. A forward deployed engineer builds the thing, stays on it and is accountable for it running next month. That is the difference we work to.</p>

<h2>How it works</h2>
<ol>
  <li><strong>Free 20-minute call</strong> to understand your business and the work in front of you.</li>
  <li><strong>A clear plan and a fixed monthly price</strong> based on how much work you have.</li>
  <li><strong>Start within a week.</strong> Your engineer gets access, learns your tools and ships the first improvements.</li>
  <li><strong>Scale up or down</strong> month to month as your needs change. Cancel anytime.</li>
</ol>

<div class="callout"><i>🌍</i><div><strong>Across time zones.</strong> Our team is based in Lahore, Pakistan, and works with businesses in the US, UK and Europe. We schedule calls at times that suit you, reply within 24 hours, and many clients like that work moves forward while they sleep.</div></div>

<h2>Pricing</h2>
<p>Plans are month-to-month and priced on the amount of work, from a few days a month to a full-time engineer. Book a free call and we'll give you one fixed monthly price.</p>
`,
    faqs: [
      ["What is a forward deployed engineer?", "An engineer who works embedded in a customer's business: learning its real processes, building software, AI and automation around them and keeping it running, rather than handing over a product and leaving."],
      ["How is this different from hiring a freelancer?", "A freelancer usually covers one skill and one project. Our team covers software, web, apps, AI and automation together, stays on your account, and takes responsibility for keeping things running."],
      ["How is it different from an agency?", "Agencies tend to deliver a project and move on. We work like part of your company: same people every month, a shared board, and ongoing improvements rather than one-off deliverables."],
      ["Who owns the code and accounts?", "You do. Everything is set up in your name or handed over to you, so you're never locked in."],
      ["Can we start small?", "Yes. Many clients start with a few days a month for one project, then add more once they see how it works."],
      ["How do we communicate?", "Through a shared board for requests, weekly written updates, and calls when they're useful. You'll have one main contact who knows your account."],
    ],
  },

  // Primary: "CMS website development" · Secondary: "WordPress development", "headless CMS", "custom WordPress design"
  {
    path: "/services/cms-development",
    type: "service",
    serviceName: "CMS design and development",
    offerFrom: "1490",
    title: "CMS Design & Development: WordPress & Headless | WebersLink",
    description: "Custom CMS websites your team can update without a developer: branded WordPress or headless CMS builds, easy page blocks, SEO fields, roles and content migration. From $1,490.",
    kicker: "CMS design & development",
    h1: "A website your team can update <em>without calling a developer.</em>",
    lead: "We design and build CMS websites on WordPress or a modern headless CMS, with branded page blocks your team can't break, SEO built in, and your old content moved across.",
    card: { title: "CMS Design & Development", blurb: "Custom WordPress and headless CMS websites your team can update themselves. From $1,490." },
    crumbs: [["Services", "/services/"]],
    related: ["/services/web-design", "/services/website-redesign", "/plugins/", "/blog/wordpress-vs-custom-website"],
    body: `
<h2>What a CMS is, in plain words</h2>
<p>A <strong>CMS (content management system)</strong> is the editing screen behind your website. With a good one, anyone on your team can change text, photos, prices, team members and blog posts, or build a new landing page, in a few minutes, without touching code and without waiting for a developer.</p>
<p>Many business websites have a CMS that's either too rigid (every change needs a developer) or too loose (one wrong click breaks the layout). We design the middle ground: <strong>flexible blocks, locked-in design</strong>.</p>

<figure class="svc-fig">
  <img src="/images/legacy-figma-elementor.jpg" alt="An investment firm website shown on a laptop, tablet and phone" width="1200" height="1200" loading="lazy">
  <figcaption><strong>Designed in Figma, built in the CMS.</strong> A website for an investment firm (client confidential), delivered as editable page blocks on WordPress so their team can update it themselves.</figcaption>
</figure>

<h2>What's included</h2>
<ul>
  <li><strong>Custom design</strong> in Figma, matched to your brand and approved before we build.</li>
  <li><strong>Your choice of CMS</strong>: WordPress for flexibility and a huge plugin ecosystem, or a headless CMS (such as Sanity or Strapi) for speed and custom apps.</li>
  <li><strong>Branded page blocks</strong>: hero, services, pricing, testimonials, FAQs, galleries and forms, which your team arranges like building blocks.</li>
  <li><strong>SEO built in</strong>: titles, descriptions, social previews, schema and sitemaps on every page.</li>
  <li><strong>Roles and approvals</strong>, so writers can draft and managers can publish.</li>
  <li><strong>Content migration</strong> from your old website, with redirects so you keep your Google rankings.</li>
  <li><strong>Training and a short video guide</strong> for your team.</li>
</ul>

<figure class="svc-fig svc-fig-grid svc-fig-grid-3">
  <img src="/assets/plugins/forms-1-builder.webp" alt="WordPress form builder with fields on the left and the form layout in the middle" width="1200" height="720" loading="lazy">
  <img src="/assets/plugins/seo-2-editor.webp" alt="WordPress SEO panel showing a Google preview, focus keyword and checklist" width="1200" height="720" loading="lazy">
  <img src="/assets/plugins/pop-2-editor.webp" alt="WordPress popup editor with headline, text and email form settings" width="1200" height="720" loading="lazy">
  <figcaption><strong>Editing screens we build.</strong> Forms, SEO and popups from our own WordPress plugins: simple, clearly labelled screens that non-technical teams use every day. <a href="/plugins/">See our free plugins</a>.</figcaption>
</figure>

<h2>WordPress or headless?</h2>
<p><strong>WordPress</strong> suits most business websites: it's familiar, affordable to run and has a plugin for almost everything. A <strong>headless CMS</strong> suits teams that need very fast sites, content shared across a website and an app, or a custom front end. We'll recommend the simpler option that does the job. <a href="/blog/wordpress-vs-custom-website">Read our WordPress vs custom website guide</a>.</p>

<h2>Pricing</h2>
<p>CMS websites start at <strong>$1,490</strong> one-time for up to 5 custom pages. Larger sites, headless builds and migrations get a fixed quote after a free call. Hosting, updates and ongoing changes are available monthly, or as part of an <a href="/services/forward-deployed-engineers">in-house team</a> plan.</p>
`,
    faqs: [
      ["Will I be able to update the site myself?", "Yes, that's the point. We build editable blocks, train your team and give you a short video guide. Most changes take a few minutes."],
      ["Can you move my existing website to a new CMS?", "Yes. We migrate your pages, posts and images, and set up redirects so links and Google rankings carry over."],
      ["Do you work with Elementor or other page builders?", "Yes. We build custom WordPress themes and Elementor sites, and we'll advise which suits your team best."],
      ["What about security and updates?", "We keep WordPress, themes and plugins up to date, add security hardening and backups, and monitor the site if you choose a care plan."],
    ],
  },
];
