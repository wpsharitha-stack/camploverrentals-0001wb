# Camp Love Rentals (camploverentals.lk) — Phase 07

## අලුත් දේ
- SEO: `/sitemap.xml`, `/robots.txt`, share image, structured data, නිවැරදි canonical links
- Security headers (HSTS, Permissions-Policy, තද CSP)
- Accessibility නිවැරදි කිරීම්
- Homepage categories සහ questions දැන් admin හි දත්ත වලින් එයි

## Update කිරීම
1. Files පරණ folder එක උඩට copy කරන්න.
2. **`public/robots.txt` delete කරන්න** (දැන් code එකෙන් හැදේ).
3. `npm test` සහ `npm run dev`, ඉන්පසු `git add -A`, `git commit -m "Phase 07"`, `git push`.

Database migration අවශ්‍ය නැහැ.

## Google හි පෙන්වීම
Admin → Settings → **Preview mode** off කළ විට පමණයි sitemap එක ලැබෙන්නේ. සැබෑ දත්ත දමා legal pages අනුමත කළ පසු off කරන්න.
Domain එකක් ගත් පසු `wrangler.toml` හි `[vars]` යටට `SITE_URL = "https://camploverentals.lk"` එකතු කරන්න.

---

# කලින් phase එකේ සටහන් (admin login)

## අලුත් දේ
- අපේම admin login page එක: `/admin/login` (email + password). Cloudflare Access අවශ්‍ය නැහැ.
- අලුත් admin dashboard පෙනුම (sidebar, cards, phone එකට ගැළපේ).

## Update කිරීම (පිළිවෙළ වැදගත්)
1. Files පරණ folder එක උඩට copy කරන්න.
2. මේවා delete කරන්න: `scripts/make-admin-config.js`, `.dev.vars.example`, `.dev.vars`, `wrangler.admin.toml`
3. Computer එකේ test කරන්න:

```bash
npm test
npm run db:migrate
npm run admin:password
npm run dev
```

`http://localhost:8787/admin` open කරන්න.

4. Live site එකට යවන්න:

```bash
npm run db:migrate:remote
npm run admin:password:remote
git add -A
git commit -m "Own admin login and new dashboard"
git push
```

Live admin: `https://<ඔබේ public site address>/admin`

5. Live login එක වැඩ කරන බව බැලූ **පසුව පමණක්**, Cloudflare හි `camploverentals-admin` Worker එක සහ එහි Access application එක delete කරන්න.
   **`camploverentals` Worker එක delete නොකරන්න.** `wrangler.toml` හි `TEAM_DOMAIN`, `POLICY_AUD` පේළි ඉවත් කළ හැකියි.

## Password
- අවම අකුරු 12. වෙනත් තැනක භාවිත නොකළ password එකක් දමන්න.
- **අමතක වුණොත්:** `npm run admin:password:remote` නැවත run කර එකම email එකට අලුත් password එකක් දමන්න.
- වැරදි උත්සාහ 5කට පසු account එක මිනිත්තු 15කට lock වේ. Password reset කළොත් lock එක ඉවත් වේ.
- Login එක පැය 8කින් ඉකුත් වේ.

## පොදු errors
- `no such column: password_hash` → `db:migrate` (හෝ `db:migrate:remote`) run කර නැහැ.
- `Too many requests` → මිනිත්තුවක් ඉවසන්න.

---

## C. Telegram alert (අවශ්‍ය නම් පමණයි)
1. Telegram හි **@BotFather** → `/newbot` → token එක ලැබේ.
2. ඔබේ bot එකට "hi" යවන්න. Browser එකේ `https://api.telegram.org/bot<TOKEN>/getUpdates` open කර `"chat":{"id":` පසු අංකය ගන්න.
3. Run කර ඇසූ විට අගය paste කරන්න:
```bash
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_ID
```
Token එක කිසිවෙකුට නොයවන්න, file එකකට නොලියන්න.

