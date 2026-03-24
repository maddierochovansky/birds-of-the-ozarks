# Birds of the Ozarks: Field Guide

A portfolio excerpt from a private client website project. This component is a hand-illustrated field guide to the birds of the Ozark Mountains near Table Rock Lake, Missouri, with a live bird sighting feed powered by the eBird API.

**Built by [Maddie Rochovansky](https://maddierochovansky.com)**

---

## What This Is

This is a self-contained showcase of one section of a larger static client website. It includes:

- A responsive field guide grid with eight bird species
- Hand-drawn SVG illustrations for each species, written directly in code
- A live sightings feed pulling real-time data from the [eBird API v2](https://documenter.getpostman.com/view/664302/S1ENwy59) (Cornell Lab of Ornithology)
- Editorial typography using IM Fell English, Libre Baskerville, and Josefin Sans

The client name has been replaced with a placeholder. Location context (Shell Knob, MO / Table Rock Lake / Stone County) is retained because it is necessary for the eBird feed to function.

---

## Project Structure

```
birds-of-the-ozarks/
├── index.html          # Page structure and SVG illustrations
├── README.md
└── assets/
    ├── css/
    │   └── styles.css  # All styles, design tokens, media queries
    └── js/
        └── birds.js    # eBird API integration and DOM rendering
```

---

## eBird Live Feed

The sightings section fetches recent bird observations from the eBird API v2 geo endpoint:

```
GET https://api.ebird.org/v2/data/obs/geo/recent
    ?lat=36.6076&lng=-93.6088&dist=40&back=14&maxResults=30
```

Results are deduplicated by species (keeping the most recent sighting per species) and capped at 24 displayed observations.

### Running the Live Feed

The feed requires a free eBird API key. You can get one at [ebird.org/api/keygen](https://ebird.org/api/keygen).

**For local or demo use:**

1. Open `assets/js/birds.js`
2. Replace `YOUR_EBIRD_API_KEY` with your key
3. The fetch is routed through [allorigins.win](https://allorigins.win) to handle CORS in a browser context

**For production use (recommended):**

The API key should never live in client-side code. The production approach is a serverless proxy function (Netlify Functions or Vercel Serverless Functions) that:

1. Receives the request from the client
2. Appends the API key from an environment variable
3. Forwards the request to eBird and returns the response

This keeps the key out of the browser entirely. See the [Netlify Functions docs](https://docs.netlify.com/functions/overview/) or [Vercel Serverless Functions docs](https://vercel.com/docs/functions) for setup.

---

## Deploying to GitHub Pages

1. Push this folder to a GitHub repository
2. Go to **Settings → Pages**
3. Set the source to the branch and root folder containing `index.html`
4. GitHub Pages will serve the file at `https://yourusername.github.io/repository-name/`

Note: the live eBird feed will show a placeholder state unless you add your API key to `birds.js`. The rest of the page renders fully without it.

---

## Known Limitations

- The last-row border fix in the sightings grid runs once at load time and does not recalculate on viewport resize. A resize observer would be more robust in production.
- `allorigins.win` is a public third-party CORS proxy used for demo purposes only. Production deployments should use a serverless proxy as described above.

---

## Technologies

- HTML5 / CSS3 / Vanilla JavaScript (no frameworks or dependencies)
- SVG illustrations written by hand in code
- [eBird API v2](https://documenter.getpostman.com/view/664302/S1ENwy59) by Cornell Lab of Ornithology
- Google Fonts: IM Fell English, Libre Baskerville, Josefin Sans

---

*Part of a private client project. Full site not publicly available.*
