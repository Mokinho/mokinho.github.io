# Faiq Zharfan — Portfolio

Personal portfolio of **Faiq Zharfan**, Senior WordPress / PHP Developer based in Kuala Lumpur.

**Live site:** https://mokinho.github.io

## Stack

- Plain HTML, CSS and JavaScript — no framework, no build step
- Hosted on GitHub Pages
- Images served as WebP, sized for display and lazy-loaded below the fold

## Structure

| Path | What it is |
| --- | --- |
| `index.html` | All page content and sections |
| `site.css` | Design system and layout (Apple-inspired: one accent colour, system font, responsive) |
| `site.js` | Logo intro (first visit per session), scroll reveal, mobile menu, FAQ accordion |
| `assets/opt/` | Optimised WebP images (hero, about, mockups, brand) |
| `assets/clients/`, `assets/logos/` | Project screenshots and client logos |
| `mokpixel/` | MokPixel branding site (separate mini-site) |

## Accessibility

Respects `prefers-reduced-motion`, `prefers-reduced-transparency` and `prefers-contrast`.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.
