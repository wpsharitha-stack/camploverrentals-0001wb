# Camp Love Rentals (camploverentals.lk) — Phase 05

## අලුත් දේ (`/admin`)
Overview, products (photos සමඟ), categories, packages, maintenance (stock ඉවත් කිරීම), payments, returns/damage, customers, messages, FAQs, destinations, testimonials, settings.
**Owner** ට සියල්ල; **staff** ට bookings, payments, customers, messages පමණයි.

## Update කිරීම
මේ zip එකේ `wrangler.toml` සහ `src/data/site.js` **නැහැ**; ඔබේ ඒවා වෙනස් නොවේ.

1. Files copy කරන්න. පරණ `public/assets/js/admin.js` delete කරන්න.
2. ඔබේ `wrangler.toml` හි **අන්තිමට** මෙය එකතු කරන්න:
```toml
# Product photos
[[r2_buckets]]
binding = "BUCKET"
bucket_name = "camploverentals-images"
```
3. `npm test` සහ `npm run dev` (database වෙනසක් නැහැ)
4. Live: `npx wrangler r2 bucket create camploverentals-images` **පසුව** `git add -A`, `git commit -m "Phase 05"`, `git push`

## Test කිරීම
- [ ] Products → Add new → Save → Edit → photo upload → product page එකේ පෙනේ
- [ ] Bookings → Payments and details → payment එකක් record කරන්න
- [ ] Settings හි WhatsApp number දැමූ විට site එකේ button පෙනේ
- [ ] Settings හි "Preview mode" off කරන්නේ සැබෑ දත්ත දැමූ පසු පමණයි
