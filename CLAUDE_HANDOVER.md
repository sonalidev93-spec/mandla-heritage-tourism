# Mandla Heritage & Eco-Tourism — Claude Code Handover

## Project Identity

**Client:** District Administration, Mandla, Madhya Pradesh  
**Project:** Heritage & Eco-Tourism Audio Guide Web App  
**Attribution:** District Administration, Mandla / जिला प्रशासन, मंडला  
**Branding:** Mandla Heritage & Eco-Tourism / मंडला विरासत एवं इको-पर्यटन  
**Logo:** `mandla_tourism_logo.jpeg` — embedded as base64 data URI in every HTML file (no external path dependency)

---

## Complete File Inventory

### Web App Pages

| File | Purpose | Size |
|------|---------|------|
| `index.html` | Home — 4 site cards, EN/HI toggle, logo hero | ~740 KB |
| `ramnagar-landing.html` | Ramnagar Fort — 7 station cards | ~740 KB |
| `station.html` | Ramnagar Fort audio player (`?qr=1..7`) | ~848 KB |
| `sita-raptan-landing.html` | Sita Raptan — 4 station cards | ~740 KB |
| `sita-raptan.html` | Sita Raptan audio player (`?track=1..4`) | ~792 KB |
| `ajgar-dadar-landing.html` | Ajgar Dadar — 3 station cards | ~740 KB |
| `ajgar-dadar.html` | Ajgar Dadar audio player (`?track=1..3`) | ~780 KB |
| `mahishmati-ghat-landing.html` | Mahishmati Ghat — 5 station cards | ~740 KB |
| `mahishmati-ghat.html` | Mahishmati Ghat audio player (`?track=1..5`) | ~796 KB |
| `make-audio.html` | Internal tool — recording guide / script reference | ~56 KB |
| `ramnagar.html` | Legacy redirect stub | 4 KB |

### Script Documents (Source of Truth for Audio Content)

| File | Content |
|------|---------|
| `audio-scripts.md` | Ramnagar Fort Audios 1–3 (bilingual) |
| `audio-scripts-4-to-7.md` | Ramnagar Fort Audios 4–7 (bilingual) |
| `sita-ajgar-audio-scripts.md` | Sita Raptan (4 audios) + Ajgar Dadar (3 audios) (bilingual) |
| `mahishmati-ghat-audio-scripts.md` | Mahishmati Ghat all 5 audios (bilingual) |

### Assets & Config

| File | Purpose |
|------|---------|
| `mandla_tourism_logo.jpeg` | Official logo (also embedded as base64 in all HTML) |
| `_headers` | Netlify security headers |

### PDFs (Script Books — for Recording Studio)

| File | Content |
|------|---------|
| `ramnagar-audio-scripts.pdf` | Ramnagar Fort 7 stations — print-ready bilingual |
| `sita-raptan-audio-scripts.pdf` | Sita Raptan 4 stations — print-ready bilingual |
| `ajgar-dadar-audio-scripts.pdf` | Ajgar Dadar 3 stations — print-ready bilingual |
| `ramnagar-fort-all-7-audio-scripts.pdf` | Combined all-sites legacy PDF |

---

## Site Structure & Navigation

```
index.html  (4 site cards)
├── ramnagar-landing.html  →  station.html?qr=1..7
│     I: Fort Gate           IV: Courtyard, Jal Kund & Adi Utsav
│     II: Inner Courtyard    V: Rai Bhagat ki Kothi
│     III: Inner Sanctum     VI: Vishnu Mandir
│                            VII: Rani Mahal
│
├── sita-raptan-landing.html  →  sita-raptan.html?track=1..4
│     I: Historical Significance
│     II: Birthplace of Luv & Kush
│     III: Footprints of Bharat
│     IV: Religious Significance & Temple
│
├── ajgar-dadar-landing.html  →  ajgar-dadar.html?track=1..3
│     I: The Site, 1926 Flood & Eco-Tourism Declaration
│     II: Python Sightings & Eco Significance
│     III: About the Indian Rock Python
│
└── mahishmati-ghat-landing.html  →  mahishmati-ghat.html?track=1..5
      I: The Sacred Narmada
      II: Narmada & Mandla (economic/cultural/religious)
      III: Mahishmati Ghat (history)
      IV: The Narmada Maha Aarti
      V: Narmada Ashtakam — Sing Along
```

---

## Audio File Naming Convention

**Total: 38 audio files needed (19 EN + 19 HI)**

### Ramnagar Fort (14 files)
```
audio1_en.mp3  audio1_hi.mp3
audio2_en.mp3  audio2_hi.mp3
audio3_en.mp3  audio3_hi.mp3
audio4_en.mp3  audio4_hi.mp3
audio5_en.mp3  audio5_hi.mp3
audio6_en.mp3  audio6_hi.mp3
audio7_en.mp3  audio7_hi.mp3
```

### Sita Raptan (8 files)
```
sita_audio1_en.mp3  sita_audio1_hi.mp3
sita_audio2_en.mp3  sita_audio2_hi.mp3
sita_audio3_en.mp3  sita_audio3_hi.mp3
sita_audio4_en.mp3  sita_audio4_hi.mp3
```

### Ajgar Dadar (6 files)
```
ajgar_audio1_en.mp3  ajgar_audio1_hi.mp3
ajgar_audio2_en.mp3  ajgar_audio2_hi.mp3
ajgar_audio3_en.mp3  ajgar_audio3_hi.mp3
```

### Mahishmati Ghat (10 files)
```
mahishm_audio1_en.mp3  mahishm_audio1_hi.mp3
mahishm_audio2_en.mp3  mahishm_audio2_hi.mp3
mahishm_audio3_en.mp3  mahishm_audio3_hi.mp3
mahishm_audio4_en.mp3  mahishm_audio4_hi.mp3
mahishm_audio5_en.mp3  mahishm_audio5_hi.mp3
```

All audio files go in the **root of the project folder** alongside the HTML files.

---

## QR Code URLs (for Physical Station Boards)

```
Ramnagar Fort:
  Station I:   yoursite.netlify.app/station.html?qr=1
  Station II:  yoursite.netlify.app/station.html?qr=2
  ...
  Station VII: yoursite.netlify.app/station.html?qr=7

Sita Raptan:
  Station I:   yoursite.netlify.app/sita-raptan.html?track=1
  ...
  Station IV:  yoursite.netlify.app/sita-raptan.html?track=4

Ajgar Dadar:
  Station I:   yoursite.netlify.app/ajgar-dadar.html?track=1
  ...
  Station III: yoursite.netlify.app/ajgar-dadar.html?track=3

Mahishmati Ghat:
  Station I:   yoursite.netlify.app/mahishmati-ghat.html?track=1
  ...
  Station V:   yoursite.netlify.app/mahishmati-ghat.html?track=5
```

---

## Google Maps Links (configured in landing pages)

| Site | Link |
|------|------|
| Ramnagar Fort | `maps.google.com/?q=22.5897°N+80.6372°E` |
| Sita Raptan | `maps.google.com/?q=Sita+Raptan+Bichhiya+Mandla` |
| Ajgar Dadar | `maps.google.com/?q=Kakaiya+Village+Mandla` |
| Mahishmati Ghat | Plus code `J946+3RX Rapta Ghat Mandla Madhya Pradesh` |

---

## Technical Architecture

### Fonts (via Google Fonts CDN)
- **Cinzel** — headings, station titles, site names
- **EB Garamond** — body text, script segments
- **Inter** — UI labels, chips, navigation

### Colour Palette (CSS variables)
```css
--stone:      #2C2416   /* dark warm background */
--gold:       #B8973A   /* primary gold */
--gold-light: #D4AE5A   /* lighter gold, active highlights */
--cream:      #F5EDD8   /* body text */
--muted:      rgba(245,237,216,0.6)  /* secondary text */
--border:     rgba(184,151,58,0.22)  /* card borders */
```

### Logo Integration
- Embedded as **base64 data URI** in every HTML file
- **Index hero:** 108px circular, gold ring border
- **All inner pages (topnav):** 40px circular, top-right
- **Background watermark:** `opacity:0.11`, `blur(1px)`, radial gradient overlay on every page

### Audio Player Architecture
Each audio page uses:
- `const SEGS` — script segments with `{type, text}` per audio per language
- `const TIMINGS` — `[[start,end],...]` per segment for text highlighting sync
- `const TRACKS` — `{num, name, file}` per audio per language
- `const FACTS` — fact chip data per language
- `const HEADERS` — page title/subtitle per language
- `const UI` — navigation labels per language

Text highlighting is driven by `requestAnimationFrame` loop comparing `audio.currentTime` against `TIMINGS` arrays.

### Language Toggle
All pages support `?lang=en` or `?lang=hi` URL parameter. Language state persists via `history.replaceState`. Card hrefs update dynamically to carry language parameter to child pages.

### Deployment
- **Platform:** Netlify Drop (drag folder to app.netlify.com/drop)
- **No build step** — pure static HTML/CSS/JS
- **No external dependencies** beyond Google Fonts CDN
- **`_headers`** file configures Netlify security headers

---

## Key Factual Details (verified and corrected)

### Ramnagar Fort
- Built by Raja Hriday Shah, **construction 1651–1667 CE**
- Located **16 km from Mandla** (not 16–24)
- **3-storey, 80 feet** above Narmada at peak
- Capital for **45 years** (not 85)
- Gond dynasty ruled for **~500 years** (not 1000)
- Architecture: **Mughal + Rajput** (not 3 traditions)
- Step well = **Jal Kund** (not baoli, not step well)
- Drainage flows into **Jal Kund** (not Narmada directly)
- Vishnu Mandir idols: **now in Mandla Museum** (not lost)
- Pahar Singh = **brother of Orchha's king Juggar Singh**
- Rani Durgavati = born Chandela Rajput, **kulvadhu of the Gond kingdom**
- Adi Utsav: PM, VP, and CM of MP have all attended in the past
- UNESCO Tentative List: **2024**; State Monument: **1984**

### Sita Raptan
- Footprints of **Bharat** (not Bhima)
- **4 stations:** Historical → Luv & Kush → Bharat Footprints → Temple & Ghat
- Audio 4 init validates `track <= 4` (fixed bug)

### Ajgar Dadar
- Area: **217.35 hectares**
- Notified eco-tourism zone: **23 December 2016** (Gazette F-15-34-2016-Das-2)
- 1926 flood created the hollow basalt chambers
- Pythons: **100–120 kg, 10–12 feet**
- Best season: **October–March, 11am–2pm**
- Distance from Kakaiya village: **~3 km**

### Mahishmati Ghat
- Former name: **Rapta Ghat** — renamed Mahishmati Ghat
- Google Maps: Plus code `J946+3RX Rapta Ghat, NH 12A, Mandla`
- Narmada Maha Aarti inaugurated: **12 November 2024**
  (Devuthani Ekadashi + Sarvartha Siddhi Yoga + Amrit Siddhi Yoga)
- **5 stations:** Sacred Narmada → Narmada & Mandla → Mahishmati Ghat → Aarti → Ashtakam
- Narmada Ashtakam: all 8 Sanskrit verses with EN + HI meanings

---

## Pending Items

1. **Record all 38 audio files** — scripts in the 4 `.md` files and 3 PDFs
2. **Update TIMINGS** in all audio pages after real recordings are done (replace estimated time arrays with actual segment timestamps)
3. **Custom domain** — get `gov.in` domain from NIC for official deployment
4. **Mahishmati Ghat PDF** — no print-ready PDF created yet for this site (create when audio scripts are finalised)

---

## How to Work in Claude Code

1. **Open the project folder** — drag `ramnagar-fort-tour/` into Claude Code or `cd` to it
2. **To edit scripts** — edit the `.md` files, then ask Claude Code to sync changes to the corresponding HTML `SEGS` blocks
3. **To add audio** — drop MP3 files into the project root alongside the HTML files
4. **To update timings** — after recording, provide the actual timestamps and ask Claude Code to update the `TIMINGS` object in the relevant HTML file
5. **To deploy** — drag the whole folder to `app.netlify.com/drop`

---

*Prepared for handover — District Administration, Mandla · Mandla Heritage & Eco-Tourism*
