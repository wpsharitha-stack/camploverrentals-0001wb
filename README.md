# Camp Lover Rentals (camploverrentals.lk) — v1.7.0

## 1.7.0 හි අලුත් දේ
- Booking form එක phone තිරයෙන් පිටතට නොයන ලෙස සකස් කළා (iPhone date box ඇතුළු).
- Announcement bar එකේ camper animation එක අලුතින් ඇන්දා.
- Review form එකේ dropdown එක වෙනුවට ඔබන තරු 5.

Database migration අවශ්‍ය නැහැ (1.6.0 එකේ 0007 දැනටමත් run කර නැත්නම් run කරන්න).

---
# Camp Lover Rentals (camploverrentals.lk) — v1.6.0

## 1.6.0 හි අලුත් දේ
- Phone එකේ admin menu එක වම් පැත්තෙන් එන drawer එකක්.
- Login page එකේ "Forgot / Reset password" (recovery key එකෙන්).
- Customer review form එක (`/contact#review`). ඔබ Admin > Testimonials හි approve කළ පසු පමණක් පෙනේ.
- නොවසන announcement bar එක සහ ඇවිදින කෙනා. Header යට ඉර ඉවත් කළා.
- Product cards පිළිවෙළ කළා. December 1–31 හිම වැටෙනවා (බලන්න `?snow=1`, නවත්වන්න `?snow=0`).

## Update කිරීම
```
npm test
npm run db:migrate
npm run dev
npm run db:migrate:remote
git add -A
git commit -m "Version 1.6.0"
git push
```
`db:migrate:remote` එක `git push` එකට පෙර run කරන්න.

## Password reset සැකසීම (එක් වරක්)
1. අහඹු key එකක් හදන්න: `node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"`
2. `npx wrangler secret put ADMIN_RESET_KEY` run කර එය paste කරන්න.
3. Key එක ආරක්ෂිත තැනක තබන්න. Chat, GitHub හෝ frontend code එකට දමන්න එපා.
- Local test කිරීමට `.dev.vars` හි `ADMIN_RESET_KEY="..."` දමන්න.
- Email එවන්නේ නැහැ. Email reset එකක් පසුව එකතු කරන තැන `src/middleware/auth.js` හි `resetPassword` ළඟ සටහන් කර ඇත.
- `npm run admin:password:remote` තවමත් වැඩ කරයි.

## Domain
ඔබේ `src/data/site.js` හි `url` එක `https://camploverrentals.lk` කරන්න. Folder, database සහ Worker නම් (`camploverentals`) වෙනස් නොකරන්න; password එකත් ඒ නම මත රඳා පවතී.

---

Update: `npm test`, `npm run db:migrate`, `npm run dev`; ඉන්පසු `npm run db:migrate:remote`, `git add -A`, `git commit -m "Version 1.5.0"`, `git push`.
`db:migrate:remote` push කිරීමට පෙර අනිවාර්යයි (0006), නැත්නම් live site එකේ error එනවා.

- Sale price / offer: Admin > Products. වේලාව Sri Lanka time.
- Category icon: Admin > Categories.
- Announcement: Admin > Settings > Announcement (හිස් නම් සැඟවේ).
- Pickup / destination map places: `src/maps.js`.
- Fonts: `public/assets/fonts/` (OFL, LICENSE.txt).

---

# Camploverrentals.lk — version 1.4.0

Update: `npm test`, `npm run db:migrate`, `npm run dev`; ඉන්පසු `npm run db:migrate:remote`, `git add -A`, `git commit -m "Version 1.4.0"`, `git push`.

- Policy text: `src/data/content.js`
- Logo / favicon: `public/assets/icons/`
- Contact details: Admin > Settings (migration 0005 හිස් තැන් පමණක් පුරවයි)

---

# Camp Love Rentals — version 1.3.1

Update: `npm test`, `npm run dev`, ඉන්පසු `git add -A`, `git commit -m "Version 1.3.0"`, `git push`.
මේ version එකේ අලුත් migration නැහැ (1.2.0 හි 0004 තවම run කර නැත්නම් `npm run db:migrate:remote`).

## සැබෑ අගයන් දිය යුතු තැන් (Admin > Settings)
- WhatsApp (94XXXXXXXXX). අවශ්‍ය නම් wrangler.toml `[vars]` හි `ADMIN_WHATSAPP` මගින් override කළ හැක.
- Facebook, Instagram, YouTube, TikTok links (https://). හිස් නම් Preview mode on ඇති විට පමණක් placeholder පෙනේ.

---

# Camp Love Rentals — version 1.2.0

## අලුත් දේ
Mobile menu icon, mobile වල products තීරු 2, swipe කරන categories, slider dots, category icons,
fixed-height FAQ, අලුත් footer, ID document upload, +/- quantity buttons, WhatsApp button/card,
admin version badge, අලුත් product/package cards.

## Update කිරීම
```
npm test
npm run db:migrate
npm run dev
```
හරි නම්:
```
npm run db:migrate:remote
git add -A
git commit -m "Version 1.2.0"
git push
```
`db:migrate:remote` run කිරීම අනිවාර්යයි (migration 0004).

## Version වෙනස් කිරීම
`src/version.js` සහ `package.json` හි `version` දෙකම වෙනස් කරන්න. `npm test` මගින් ගැළපීම පරීක්ෂා කරයි.

## ID documents
- R2 bucket `camploverentals-images` හි `id/` folder එකේ. Public URL නැහැ; admin login වූ අයට පමණක් download.
- Booking එක returned/cancelled වී දින 30කට පසු cron එකෙන් delete වේ (`KEEP_DAYS`, `src/services/documents.js`).
- `npm run db:backup` හි files ඇතුළත් නොවේ.

---

# Camp Love Rentals — version 1.0.0 (Phase 08)

## මේ version එකේ අලුත් දේ
- Admin dashboard: icons සහිත menu, ආදායම් chart, අද කළ යුතු වැඩ, product photos, search, bookings CSV download.

## 1. Update කිරීම
Files පරණ folder එක උඩට copy කරන්න. `public/robots.txt` තිබේ නම් delete කරන්න.

```bash
npm test
npm run db:migrate
npm run dev
```
`http://localhost:8787` සහ `/admin` බලන්න. හරි නම් `Ctrl + C`:

```bash
npm run db:migrate:remote
git add -A
git commit -m "Version 1.0.0"
git push
```
`git push` කිරීමට පෙර `git status` බලන්න. `.dev.vars`, `.env`, `backup.sql` ලැයිස්තුවේ **තිබිය යුතු නැහැ**.

## 2. Launch කිරීමට පෙර checklist
- [ ] Live `/admin` login වැඩ කරයි. Password එක අකුරු 12+ සහ වෙනත් තැනක භාවිත නොකළ එකකි.
- [ ] Cloudflare සහ GitHub accounts වල two-factor authentication on.
- [ ] Settings: WhatsApp, phone, email, pickup location, payment instructions.
- [ ] Demo products සහ packages delete කර සැබෑ ඒවා (ඔබේම photos සමඟ) දමා තිබේ.
- [ ] FAQ සහ destinations කියවා නිවැරදි කර තිබේ.
- [ ] Legal pages: `src/data/content.js` හි `[Owner approval needed]` කොටස් ඔබ තීරණය කර තිබේ. "Draft template" පේළිය `src/pages/info.js` හි `legal` function එකේ ඇත.
- [ ] Phone එකකින් booking එකක් යවා, admin හි confirm → rented → returned කර බැලුවා.
- [ ] අවසානයේ Settings → **Preview mode off**.

## 3. Backup (සතියකට වරක්වත්)
```bash
npm run db:backup
```
`backup.sql` සෑදේ. එහි **customer දත්ත සහ password hashes** ඇත: GitHub, email හෝ chat වලට දමන්න එපා. ආරක්ෂිත තැනකට ගෙනියන්න. මීළඟ backup එක එම නමම භාවිත කරන නිසා දිනය සහිතව rename කරන්න.
Photos (R2) මේ backup එකේ නැහැ. ඔබේ මුල් photos තබා ගන්න.

## 4. Custom domain (domain එක ගත් පසු)
1. Domain එක මිලදී ගන්න (`.lk` සඳහා domains.lk හෝ register.lk).
2. Cloudflare dashboard → **Add a domain** → Free plan.
3. Cloudflare දෙන nameservers දෙක domain එක ගත් තැන දමන්න. Active වීමට පැය කිහිපයක් ගත විය හැකියි.
4. Workers & Pages → `camploverentals` → Settings → Domains & Routes → **Add → Custom domain**.
5. `wrangler.toml` හි `[vars]` යටට: `SITE_URL = "https://camploverentals.lk"` දමා `git push`.
6. Google Search Console හි domain එක එකතු කර `/sitemap.xml` submit කරන්න.

## 5. පොදු errors
- `no such table` / `no such column` → `npm run db:migrate` (live: `db:migrate:remote`).
- Login බැරි → `npm run admin:password:remote`.
- `Too many requests` → මිනිත්තුවක් ඉවසන්න.
- Deploy වී නැති → Cloudflare → Workers & Pages → `camploverentals` → Deployments හි log එක බලන්න.

## තවම නැති දේ
Online payment, email notifications (domain අවශ්‍යයි), delivery fees, staff accounts screen.
