# Texla Turf Website Build Brief

## Business Info (FACTS - keep these exact)
- Company: Texla Turf
- Contact: Rob Rodgers
- Phone: (409) 553-9447
- Email: Rob@TexlaTurf.com
- ~3 years in business
- Location: Southeast Texas

## Services (all real, keep the list)
- Artificial Turf Installation (residential, commercial, sports fields, putting greens, pool areas)
- Custom Design and Consultation (site assessment, product selection, layout planning)
- Maintenance and Repair (cleaning, grooming, infill replenishment, seam repair)
- Removal and Replacement (old turf removal, substrate prep, new install)
- Drainage Solutions (sub-base prep, drainage system installation)
- Pet-Friendly Turf Installation (odor-resistant infill, pet-specific products)

## Visualizer API (KEEP EXACTLY - do NOT change the endpoint)
- Endpoint: https://vercel-blue-alpha-66.vercel.app/api/transform
- POST JSON: { "image": "<base64 JPEG data URL>", "instructions": "<optional text max 400 chars>" }
- Response: { "success": true, "transformed": "<base64 JPEG data URL>" }
- Input gets resized to 1024x1024 square JPEG, quality 0.88

## Design Direction
- Color palette: forest greens, warm earth tones, clean whites, charcoal/dark accents
- NO blue, NO purple, NO lavender - dead giveaway of AI design
- Think natural, grounded, real. Like a landscaping company, not a tech startup.
- Fonts: clean sans-serif for body (Inter, Source Sans Pro, or similar), serif accent for headings if it looks good
- Mobile-first responsive
- Modern but not trendy - should still look good in 2 years

## Copy Direction (CRITICAL)
- ALL the old marketing copy is AI-generated garbage. Do NOT reuse any of it.
- Write like a real person describing a real business. Direct. No fluff.
- NO "comprehensive solutions", NO "transform your outdoor space into an oasis", NO "year-round lush landscape"
- Think: how would a contractor describe his work to a neighbor? That's the voice.
- Short sentences. Real benefits. No corporate speak.
- Example good: "We install artificial turf that looks real and lasts. No mowing, no watering, no dead spots."
- Example bad: "Our comprehensive artificial turf solutions provide a lush, green landscape without the hassle of traditional lawn care."

## Pages to Build
1. **index.html** - Home page
   - Hero with real project photo background (use one of the gallery images), company name, tagline, phone number
   - Brief "what we do" section - 2-3 sentences max
   - Services overview (6 cards with icons, not the full descriptions)
   - A few featured gallery photos
   - CTA to contact/call

2. **visualizer.html** - AI Visualizer
   - Recreate the EXACT same functionality from the current site
   - Upload photo → send to Vercel API → show before/after slider
   - Same file handling, same resize logic, same error handling
   - Just restyle to match the new design
   - The full working visualizer source code is in ~/texla-turf/original-site/pages/visualizer.html embedded in a JSON string in the script tags (search for "Texla Turf AI Visualizer" or "API_ENDPOINT")

3. **services.html** - Services page
   - Each of the 6 services with description and relevant details
   - Write fresh copy for each - practical, specific, no fluff

4. **gallery.html** - Gallery page
   - Photo grid using the images in ./images/
   - Organize by category if possible (putting greens, pool areas, general)
   - Before/after pairs where we have them (Port Arthur, Lumberton Pool, Mo's House)
   - Lightbox or modal for full-size viewing

5. **contact.html** - Contact page
   - Contact form (Name, Email, Message)
   - Rob Rodgers, (409) 553-9447, Rob@TexlaTurf.com
   - The form can be a static HTML form - we'll hook up the backend later

## Image Files Available (in ./images/)
- Logo: Texcla-e467a1c.png
- Before/After pairs: "Port Arthur Before.jpg" / "Port Arthur After.jpg", "Lumberton Pool Before.jpg" / "Lumberton Pool-4569ea6.jpg", "Mo's House Before.jpg" / "Mo's House After.jpg"
- Gallery photos: 1.jpg through 11.jpg, various IMG_*.jpg files, various Facebook post images (530*.jpg, 540*.jpg, 550*.jpg, 554*.jpg, 585*.jpg, 587*.jpg)
- Services page photo: Pool-Area-Turf-May-2023-600x800.webp
- Hero background: 125027 (rename to hero-bg.jpg)
- IMG_8062.jpg (dog on turf - great for pet-friendly section)

## Technical Requirements
- Static HTML/CSS/JS only - no build tools, no frameworks
- Single CSS file shared across pages (style.css)
- Shared nav/footer structure across all pages
- Fast loading - optimize images references, lazy load gallery
- Accessible - proper alt text, semantic HTML, keyboard nav
- SEO basics - meta tags, title tags, Open Graph

## File Structure
```
site/
├── index.html
├── visualizer.html
├── services.html
├── gallery.html
├── contact.html
├── style.css
├── script.js (shared JS - nav toggle, etc)
├── visualizer.js (visualizer-specific JS)
└── images/ (already populated)
```

Build ALL files. Make it complete and functional. No placeholder "lorem ipsum" anywhere.
