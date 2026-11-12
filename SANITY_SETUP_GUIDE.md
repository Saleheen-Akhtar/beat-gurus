# Beat Gurus — Sanity CMS Setup & Management Guide

This project includes a **high-performance, edge-cached Sanity Headless CMS integration** with **automatic static fallback**.

---

## ⚡ How It Works
- **Edge CDN Caching (`useCdn: true`):** Responses are delivered in $< 50\text{ms}$ globally.
- **Zero-Downtime Fallback:** If Sanity is not yet configured or offline, the site instantly renders the existing static data without any blank screens or errors.
- **Visual Image Cropping:** All images support Sanity Hotspots so band members' faces and drums never get cropped awkwardly on mobile or desktop.
- **Automatic WebP Conversion:** Image assets are optimized and served in modern WebP/AVIF formats on the fly.

---

## 🚀 3-Minute Quick Setup

### Step 1: Create a Free Sanity Project
Run this command in a new terminal window:
```bash
npm create sanity@latest -- --project beat-gurus-cms --dataset production
```
*(Or create a free account at [sanity.io](https://www.sanity.io) and create a project called "Beat Gurus").*

### Step 2: Add Your Project ID to `.env`
Open your `.env` file (and your Vercel Environment Variables):
```env
VITE_SANITY_PROJECT_ID=your_sanity_project_id
VITE_SANITY_DATASET=production
```

### Step 3: Copy Pre-Built Schemas into Your Sanity Studio
The schemas are already generated for you in [`sanity/schemas/`](./sanity/schemas):
- **Shows & Formats:** `sanity/schemas/show.js` (Title, duration, cover photo, gallery, description)
- **Testimonials & Reviews:** `sanity/schemas/testimonial.js` (Client name, role/event, quote)
- **Milestones & Achievements:** `sanity/schemas/milestone.js` (Year, metric, title, description)
- **Instruments:** `sanity/schemas/instrument.js` (Name, origin, description, photo)

---

## 💻 Managing Content in Sanity Studio

### Option A: Free Hosted Studio (Recommended)
You can deploy the Sanity Studio for free to the web so the band manager can edit content from anywhere:
```bash
npx sanity deploy
```
This gives you a free hosted web address like `https://beat-gurus.sanity.studio` where anyone on your team can log in with Google to upload photos, add shows, or edit reviews!

### Option B: Local Studio
To run the editor locally:
```bash
cd sanity
npx sanity dev
```
Open `http://localhost:3333` to add and edit content.
