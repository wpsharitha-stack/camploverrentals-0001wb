# Camp Love Rentals (camploverentals.lk) — Phase 06

## අලුත් දේ
Domain නැතිව live admin login, admin booking වල **WhatsApp customer** button, අලුත් booking එකකට Telegram alert (අවශ්‍ය නම්).

## Update කිරීම
Files copy කරන්න (`wrangler.toml`, `site.js` zip එකේ නැහැ). ඉන්පසු `npm test`.

## A. Live database එක
```bash
npm run db:migrate:remote
npx wrangler d1 execute camploverentals-db --remote --command "INSERT OR IGNORE INTO users (email, role) VALUES ('you@example.com','owner')"
```
ඉන්පසු `git add -A`, `git commit -m "Phase 06"`, `git push`.

## B. Admin Worker (වෙනම address එකක්)
1. `npm run deploy:admin` → `camploverentals-admin.<subdomain>.workers.dev` ලැබේ.
2. Cloudflare → **Zero Trust → Access → Applications → Self-hosted**.
3. Destinations හි හිස් "Public hostname" කොටස ඉවත් කර **+ Add Workers** → `camploverentals-admin` **පමණක්** තෝරන්න. (`camploverentals` තේරුවොත් customers ටත් login ඉල්ලයි.)
4. Policy: **Allow → Emails →** ඔබේ email එක පමණයි. Save.
5. Application එකේ **AUD tag** එක සහ Zero Trust **team domain** එක `wrangler.toml` හි දමන්න:
```toml
TEAM_DOMAIN = "https://YOUR-TEAM.cloudflareaccess.com"
POLICY_AUD = "AUD-TAG"
```
6. නැවත `npm run deploy:admin`.
7. `https://camploverentals-admin.<subdomain>.workers.dev/admin` open කර email එකට එන code එකෙන් ඇතුළු වන්න.

**වැදගත්:** code වෙනස් කළ පසු `git push` කරන්නේ public site එක පමණයි. Admin එක update කිරීමට `npm run deploy:admin` ද run කරන්න.

## C. Telegram alert (අවශ්‍ය නම් පමණයි)
1. Telegram හි **@BotFather** → `/newbot` → token එක ලැබේ.
2. ඔබේ bot එකට "hi" යවන්න. Browser එකේ `https://api.telegram.org/bot<TOKEN>/getUpdates` open කර `"chat":{"id":` පසු අංකය ගන්න.
3. Run කර ඇසූ විට අගය paste කරන්න:
```bash
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_ID
```
Token එක කිසිවෙකුට නොයවන්න, file එකකට නොලියන්න.

## Domain එකක් ගත් පසුව
Email notifications, online payment gateway (PayHere), SEO indexing.
