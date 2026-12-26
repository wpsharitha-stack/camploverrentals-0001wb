# Camp Love Rentals (camploverentals.lk) — Phase 02

## මේ phase එකේ එකතු කළේ
Equipment catalog (categories 14), product විස්තර, packages, destinations, About, Contact, FAQ සහ legal pages 6.
දැන් සියලු pages Worker එකෙන් හැදේ; header/footer එක තැනකයි (`src/layout.js`).

| File | කාර්යය |
| --- | --- |
| `src/index.js` | URL අනුව page තෝරන router + security headers |
| `src/layout.js` | පොදු header, footer, meta tags |
| `src/pages/*.js` | එක් එක් page |
| `src/data/site.js` | WhatsApp, phone, email, address (**ඔබ පුරවන්න**) |
| `src/data/catalog.js` | **Demo** products සහ packages |
| `src/data/content.js` | Destinations, FAQ, legal drafts |

**ඉවත් කළ files (පරණ folder එකේ ඇත්නම් delete කරන්න):** `public/index.html`, `public/404.html`, `public/assets/js/config.js`.
WhatsApp number දැන් දමන්නේ `src/data/site.js` එකටයි.

`SITE.preview = true` තිබෙන තුරු demo banner එක පෙනේ, search engines index නොකරයි.

## Test කිරීම
- [ ] `npm run dev` කර menu එකේ සියලු links open වේ
- [ ] Equipment → category → product → "Book This Equipment"
- [ ] Phone width එකේ පැත්තට scroll නැහැ
- [ ] `/abc` → "Page not found"

Online booking සහ contact form එක Phase 03–04 දී.

---
## 1. අවශ්‍ය දේවල් (එක් වරක්)
- [Node.js](https://nodejs.org) LTS
- [Git](https://git-scm.com)
- VS Code
- GitHub account සහ Cloudflare account

## 2. Computer එකේ run කිරීම
Zip එක extract කර `camploverentals` folder එක VS Code වලින් open කරන්න. Terminal (`Ctrl + ` `) එකේ:

```bash
npm install
npm run dev
```

Browser එකේ `http://localhost:8787` open කරන්න. නවත්වන්න `Ctrl + C`.

## 3. GitHub එකට දැමීම
GitHub හි `camploverentals` නමින් හිස් **private** repository එකක් හදන්න (README add නොකරන්න). ඉන්පසු:

```bash
git init
git add .
git commit -m "Phase 02: frontend pages"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/camploverentals.git
git push -u origin main
```

`npm install` කළ පසු හැදෙන `package-lock.json` ද commit වේ. එය හොඳයි.

Phase 01 එක දැනටමත් push කර ඇත්නම් මෙපමණක් ප්‍රමාණවත්: `git add -A`, `git commit -m "Phase 02"`, `git push`.

## 4. Cloudflare එකට deploy කිරීම
1. Cloudflare dashboard → **Workers & Pages** → **Create** → GitHub repository import කරන්න.
2. `camploverentals` repo එක තෝරන්න. Project නම `camploverentals` ම විය යුතුයි.
3. Build command හිස්ව තබන්න; Deploy command: `npx wrangler deploy`.
4. Deploy වූ පසු `*.workers.dev` URL එක phone එකෙන් බලන්න.

Dashboard එකේ button නම් කාලයත් සමඟ ටිකක් වෙනස් විය හැකියි. Custom domain එක Phase 08 දී.

## 5. පොදු errors
| Error | විසඳුම |
| --- | --- |
| `npm is not recognized` | Node.js install කර VS Code නැවත open කරන්න |
| PowerShell `running scripts is disabled` | Terminal එක **Command Prompt** ලෙස මාරු කරන්න |
| `Port 8787 is already in use` | පරණ terminal එක වසන්න, හෝ `npx wrangler dev --port 8788` |
| `git push` rejected | GitHub repo එක හිස්දැයි බලන්න |
| Git `Please tell me who you are` | `git config --global user.name "Your Name"` සහ `git config --global user.email "you@example.com"` |

## Launch කිරීමට පෙර වෙනස් කළ යුතු දේ
- Hero illustration එක වෙනුවට ඔබට අයිති camping photo එකක්
- Equipment, FAQ, destination විස්තර owner approve කිරීම
