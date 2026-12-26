# Camp Love Rentals (camploverentals.lk) — Phase 04

## අලුත් දේ
`/book` page එක, availability පරීක්ෂාව, මිල ගණනය, stock වෙන් කිරීම, `/admin` හි booking management, පැය 24 hold.

**නීති** (`src/services/pricing.js` හි වෙනස් කළ හැකියි): රාත්‍රී ගණන (අවම දින 1), cleaning දින 1, hold පැය 24, උපරිම දින 30, pickup පමණයි.

| File | කාර්යය |
| --- | --- |
| `src/services/pricing.js` | මිල සහ rental නීති |
| `src/services/booking.js` | Availability, booking, status වෙනස් කිරීම |
| `src/validation/booking.js` | Booking form validation |
| `src/pages/book.js`, `public/assets/js/book.js` | Booking form |
| `migrations/0002_booking_blocked_until.sql` | Database වෙනසක් |
| `tests/booking.test.js` | මිල සහ දින tests |

## Update කිරීම
1. **පළමුව** ඔබේ `wrangler.toml` හි `database_id` එක (සහ `TEAM_DOMAIN`, `POLICY_AUD`), `src/data/site.js` හි විස්තර copy කර තබා ගන්න.
2. අලුත් files copy කර, ඒ අගයන් නැවත දමන්න.
3. `npm test`, `npm run db:migrate`, `npm run dev`
4. Live: `npm run db:migrate:remote` **පසුව** `git push`.

## Test කිරීම
- [ ] `/book` හි දින සහ භාණ්ඩ තේරූ විට මිල පෙනේ
- [ ] Request යැවූ විට `CL-...` reference එකක් ලැබේ
- [ ] `/admin` හි booking එක පෙනේ; Confirm / Cancel වැඩ කරයි
- [ ] එකම දිනවලට stock එකට වඩා book කළ නොහැක

**සටහන:** Access setup කරන තුරු live `/admin` open නොවේ. එවිට live bookings confirm කළ නොහැකි අතර පැය 24කින් cancel වේ.

---

## කලින් phase (03) සටහන්
D1 database (migrations), API, contact form, admin login (Cloudflare Access). Products, packages, destinations, FAQ දැන් database එකෙන් කියවයි.

| File | කාර්යය |
| --- | --- |
| `migrations/0001_schema.sql` | Database tables සියල්ල |
| `scripts/`, `seed/demo.sql` | Demo දත්ත (සැබෑ මිල නොවේ) |
| `src/services/catalog.js` | Database queries |
| `src/routes/api.js` | API |
| `src/validation/contact.js` | Form validation |
| `src/middleware/auth.js` | Admin token පරීක්ෂාව |
| `src/pages/admin.js` | Admin page (messages බැලීම) |
| `tests/` | Automatic tests |

**ඉවත් කළ file:** `src/data/catalog.js` (පරණ folder එකේ ඇත්නම් delete කරන්න).

## A. Computer එකේ run කිරීම
```bash
npm install
npm test
```
Project root එකේ `.dev.vars` නමින් file එකක් හදා මෙය ලියන්න (ඔබේ email එක):
```
DEV_ADMIN_EMAIL="you@example.com"
```
ඉන්පසු (පේළිය බැගින්; `you@example.com` වෙනුවට ඒ email එකම):
```bash
npm run db:migrate
npm run db:seed
npx wrangler d1 execute camploverentals-db --local --command "INSERT INTO users (email, role) VALUES ('you@example.com','owner')"
npm run dev
```
**Test:** `/equipment` හි products පෙනේ → `/contact` හි message එකක් යවන්න → `/admin` හි එය පෙනේ.

## B. Cloudflare එකට (මේ පිළිවෙළටම; push කිරීමට **පෙර**)
1. `npx wrangler login`
2. `npx wrangler d1 create camploverentals-db` → ලැබෙන `database_id` එක `wrangler.toml` එකට දමන්න. (wrangler "config එකට එකතු කරන්නද?" ඇසුවොත් **No**.)
3. `npm run db:migrate:remote` සහ `npm run db:seed:remote`
4. `npx wrangler d1 execute camploverentals-db --remote --command "INSERT INTO users (email, role) VALUES ('you@example.com','owner')"`
5. `git add -A`, `git commit -m "Phase 03"`, `git push`

## C. Admin login (Cloudflare Access)
Setup කරන තුරු live site එකේ `/admin` "Not authorised" පෙන්වයි. එය නිවැරදියි.
1. Cloudflare dashboard → **Zero Trust** (පළමු වරට team නමක් සහ Free plan තෝරන්න; payment විස්තර ඉල්ලිය හැකියි).
2. **Access → Applications → Add → Self-hosted**.
3. Hostname දෙකක් එකම application එකට: `camploverentals.<ඔබේ-subdomain>.workers.dev` path `admin`, සහ එම hostname path `api/admin`.
4. Policy: **Allow** → **Emails** → ඔබේ email එක පමණයි.
5. Application එකේ **Application Audience (AUD) Tag** එක copy කර `wrangler.toml` හි `POLICY_AUD` එකට, `https://<team-name>.cloudflareaccess.com` එක `TEAM_DOMAIN` එකට දමා push කරන්න.

Dashboard menu නම් ටිකක් වෙනස් විය හැකියි. හිර වුණොත් screenshot එකක් එවන්න.

## පොදු errors
| Error | විසඳුම |
| --- | --- |
| Page එකේ "Something went wrong" | Migration හෝ seed run කර නැහැ |
| `no such table` | `npm run db:migrate` (live නම් `:remote`) |
| `/admin` 401 (local) | `.dev.vars` email සහ users table email එක සමානද බලන්න; `npm run dev` නැවත අරඹන්න |
| Deploy fail: database not found | `database_id` එක දමා නැහැ |
| Form එකේ "Too many messages" | මිනිත්තුවක් ඉන්න |
