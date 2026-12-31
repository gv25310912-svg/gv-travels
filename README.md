# GV Travels — Full-Stack Tour & Flight Booking Website

A complete, mobile-responsive travel booking platform built with **HTML5, Vanilla CSS, Vanilla JavaScript**, and a **Node.js REST API backend** with persistent JSON storage (`data/bookings.json`) and HTTP Range video streaming.

## How to Run

```bash
cd /home/antigravity/gv-travels
node server.js
```

Open `http://localhost:3000` in your browser or mobile device (on the same network).

## Features Included

- **Pre-Open Intro Splash Screen**: Displays the GV crown logo up front over a cinematic video showcase before entering the site.
- **Background Company Logo Watermark**: Fixed subtle GV logo watermark across the site after entering.
- **Popular Tourist Places**: Filterable by *Most Visited*, *Most Popular*, and *Most Beautiful*.
- **5-Minute Fullscreen Video Tours**: Every destination includes a fullscreen 5:00 preview modal with chapter markers, Ken Burns HD playback, ambient sound toggle, and direct native MP4 video playback.
- **Plane Ticket Booking**: Real backend-powered flight search (`GET /api/flights/search`) across domestic & international routes with optional hotel add-on.
- **Arranged Food, Stay, Sightseeing & End-of-Tour Gifts**: Meal preference selector and free gift picker included at checkout.
- **Attractive Offers & Promo Validation**: Server-side coupon verification (`POST /api/offers/validate`):
  - `GVFIRST15` — 15% OFF
  - `ROYAL20` — 20% OFF
  - `COUPLE3000` — ₹3,000 OFF
  - `FAMILY25` — 25% OFF
- **Persistent Bookings & Confirmation**: Displays **`THANKYOU FOR YOUR BOOKING`** with printable e-ticket reference saved to `data/bookings.json`.
- **My Bookings Lookup**: View, search by reference ID, and cancel saved bookings.

## Adding Your Own Videos

Drop `.mp4` or `.webm` files into `public/assets/videos/` and the server will automatically detect and play them:

- `intro.mp4` — Intro splash video before entering the site
- `taj-mahal.mp4` — Taj Mahal 5-minute video tour
- `goa-beach.mp4` — Goa Sunset Sanctuary 5-minute video tour
- `kerala-munnar.mp4` — Munnar & Kerala Backwaters 5-minute video tour
- `jaipur-palace.mp4` — Jaipur Royal Heritage 5-minute video tour
- `paris-eiffel.mp4` — Paris Twilight Royale 5-minute video tour

You can also click **Play Your Intro Video** or **Use Own Video** right inside the UI to preview any local video immediately in fullscreen.

## Backend API Endpoints

- `GET /api/health`
- `GET /api/config`
- `GET /api/destinations?category=all|most-visited|most-popular|most-beautiful`
- `GET /api/plans`
- `GET /api/offers`
- `GET /api/gifts`
- `GET /api/flights/search?from=MAA&to=GOI&date=YYYY-MM-DD&passengers=2&cabin=economy`
- `POST /api/offers/validate`
- `GET /api/bookings`
- `POST /api/bookings`
- `GET /api/bookings/:ref`
- `DELETE /api/bookings/:ref`
