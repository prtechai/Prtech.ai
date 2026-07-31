# PRTECH.AI Chatbot + Policy Pages — Setup

## 1. Files to add to your repo (github.com/prtechai/Prtech.ai)

```
Prtech.ai/
├── index.html                          (existing — add 1 line, see step 3)
├── chatbot-widget.js                   (new — add this file)
├── terms.html                          (new)
├── privacy.html                        (new)
├── refund-policy.html                  (new)
└── netlify/
    └── functions/
        └── chat.js                     (new)
```

## 2. Groq API key (free)

1. Go to https://console.groq.com → create free account → generate an API key.
2. In Netlify dashboard → Site settings → Environment variables → add:
   `GROQ_API_KEY = <your key>`
3. Netlify auto-detects `netlify/functions/*.js` — no extra config needed since you
   already have `netlify.toml`. Just make sure it has (add if missing):

```toml
[build]
  functions = "netlify/functions"
```

## 3. Embed the chatbot widget

In `index.html`, right before `</body>`, add:

```html
<script src="chatbot-widget.js" defer></script>
```

That's it — floating AI Agent button appears bottom-right, matches your existing
hero_robot.png branding, and answers questions using your site's real content
(services, pricing, portfolio, FAQ) via Groq's Llama 3.3 70B — free tier, fast.

## 4. Link the policy pages in your footer

In `index.html`, find the footer section with `[Services] [About] [Portfolio] [Contact]`
and add:

```html
<a href="terms.html">Terms of Service</a>
<a href="privacy.html">Privacy Policy</a>
<a href="refund-policy.html">Refund Policy</a>
```

## 5. Test locally with Codex/Netlify CLI

```bash
npm install -g netlify-cli
netlify dev
```

This runs the function locally at `http://localhost:8888/.netlify/functions/chat`
so the widget works before you push live.

## 6. Update the knowledge base later

Everything the chatbot knows lives in the `KNOWLEDGE_BASE` string at the top of
`netlify/functions/chat.js`. When you add new products, pricing, or FAQs to the
site, update that string too — no vector DB needed at this site size.

## Why this approach (not a bigger stack)

Your site is static HTML/CSS/JS on Netlify — no existing backend. Adding a Netlify
Function keeps everything serverless, free-tier friendly, and deploys automatically
with your existing GitHub → Netlify pipeline. No new hosting, no new infra.
