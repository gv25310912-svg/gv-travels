// GV Travels — Full-Stack Node.js Server (Zero External Dependencies)
// Serves frontend assets (with HTTP Range streaming for videos) + REST API + JSON persistence

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { URL } = require('url');
const {
  DESTINATIONS,
  PLANS,
  OFFERS,
  GIFTS,
  AIRPORTS,
  searchFlights,
  validateOffer
} = require('./data/catalog');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const VIDEOS_DIR = path.join(PUBLIC_DIR, 'assets', 'videos');
const DATA_DIR = path.join(__dirname, 'data');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');

// Ensure data directory and bookings storage exist
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(VIDEOS_DIR, { recursive: true });
if (!fs.existsSync(BOOKINGS_FILE)) {
  fs.writeFileSync(BOOKINGS_FILE, JSON.stringify([], null, 2));
}

function readBookings() {
  try {
    const raw = fs.readFileSync(BOOKINGS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeBookings(list) {
  const tmp = `${BOOKINGS_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(list, null, 2));
  fs.renameSync(tmp, BOOKINGS_FILE);
}

function detectLocalVideo(baseName) {
  for (const ext of ['.mp4', '.webm', '.mov']) {
    const candidate = path.join(VIDEOS_DIR, `${baseName}${ext}`);
    if (fs.existsSync(candidate)) {
      return `/assets/videos/${baseName}${ext}`;
    }
  }
  return null;
}

function enrichDestinations() {
  return DESTINATIONS.map(dest => ({
    ...dest,
    videoUrl: detectLocalVideo(dest.id) || null
  }));
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > 1_000_000) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function generateBookingRef() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) {
    code += chars[bytes[i] % chars.length];
  }
  return `GV-${new Date().getFullYear()}-${code}`;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime'
};

function serveStatic(req, res, pathname) {
  let relPath = pathname === '/' ? '/index.html' : pathname;
  try {
    relPath = decodeURIComponent(relPath);
  } catch {
    res.writeHead(400);
    return res.end('Bad Request');
  }

  const safePath = path.normalize(path.join(PUBLIC_DIR, relPath));
  if (!safePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.stat(safePath, (err, stat) => {
    if (err || !stat.isFile()) {
      // Fallback to index.html for unknown non-API routes
      if (!pathname.startsWith('/assets/') && !path.extname(pathname)) {
        const indexPath = path.join(PUBLIC_DIR, 'index.html');
        fs.readFile(indexPath, (iErr, content) => {
          if (iErr) {
            res.writeHead(404);
            return res.end('Not Found');
          }
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(content);
        });
        return;
      }
      res.writeHead(404);
      return res.end('Not Found');
    }

    const ext = path.extname(safePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    // Support HTTP Range requests for smooth video seeking in fullscreen
    const range = req.headers.range;
    if (range && (ext === '.mp4' || ext === '.webm' || ext === '.mov')) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
      if (isNaN(start) || start >= stat.size || end >= stat.size || start > end) {
        res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
        return res.end();
      }
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
        'Content-Type': contentType
      });
      fs.createReadStream(safePath, { start, end }).pipe(res);
      return;
    }

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stat.size,
      'Accept-Ranges': 'bytes',
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600'
    });
    fs.createReadStream(safePath).pipe(res);
  });
}

async function handleApi(req, res, urlObj) {
  const { pathname, searchParams } = urlObj;
  const method = req.method.toUpperCase();

  // Basic CORS support for local testing
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  if (pathname === '/api/health' && method === 'GET') {
    return sendJson(res, 200, {
      status: 'ok',
      brand: 'GV Travels',
      bookingsCount: readBookings().length,
      timestamp: new Date().toISOString()
    });
  }

  if (pathname === '/api/config' && method === 'GET') {
    return sendJson(res, 200, {
      brand: 'GV Travels',
      tagline: 'Curated Destinations & Priority Flights',
      logoUrl: '/assets/images/gv-logo.jpg',
      introVideoUrl: detectLocalVideo('intro') || null,
      airports: AIRPORTS,
      gifts: GIFTS
    });
  }

  if (pathname === '/api/destinations' && method === 'GET') {
    const category = searchParams.get('category');
    let list = enrichDestinations();
    if (category && category !== 'all') {
      list = list.filter(d => d.category === category);
    }
    return sendJson(res, 200, { destinations: list });
  }

  if (pathname === '/api/plans' && method === 'GET') {
    return sendJson(res, 200, { plans: PLANS });
  }

  if (pathname === '/api/offers' && method === 'GET') {
    return sendJson(res, 200, { offers: OFFERS });
  }

  if (pathname === '/api/gifts' && method === 'GET') {
    return sendJson(res, 200, { gifts: GIFTS });
  }

  if (pathname === '/api/flights/search' && method === 'GET') {
    const flights = searchFlights({
      from: searchParams.get('from') || 'MAA',
      to: searchParams.get('to') || 'GOI',
      date: searchParams.get('date') || '',
      passengers: searchParams.get('passengers') || 1,
      cabin: searchParams.get('cabin') || 'economy'
    });
    return sendJson(res, 200, { flights });
  }

  if (pathname === '/api/offers/validate' && method === 'POST') {
    try {
      const body = await parseJsonBody(req);
      const result = validateOffer(body.code, body.amount);
      return sendJson(res, result.valid ? 200 : 400, result);
    } catch (err) {
      return sendJson(res, 400, { valid: false, message: err.message });
    }
  }

  if (pathname === '/api/bookings' && method === 'GET') {
    const bookings = readBookings().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return sendJson(res, 200, { bookings });
  }

  if (pathname === '/api/bookings' && method === 'POST') {
    try {
      const body = await parseJsonBody(req);
      const customerName = String(body.customerName || '').trim();
      const email = String(body.email || '').trim();
      const phone = String(body.phone || '').trim();
      const travelDate = String(body.travelDate || '').trim();
      const travelers = Math.max(1, Math.min(20, parseInt(body.travelers, 10) || 1));
      const bookingType = body.type === 'flight' ? 'flight' : 'tour';

      if (!customerName || customerName.length < 2) {
        return sendJson(res, 400, { error: 'Please enter the traveler’s full name.' });
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return sendJson(res, 400, { error: 'Please enter a valid email address.' });
      }
      if (!phone || phone.replace(/\D/g, '').length < 7) {
        return sendJson(res, 400, { error: 'Please enter a valid mobile number.' });
      }
      if (!travelDate) {
        return sendJson(res, 400, { error: 'Please choose your travel date.' });
      }

      const giftObj = GIFTS.find(g => g.id === body.giftId) || GIFTS[0];
      const mealPreference = ['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Jain / Regional'].includes(body.mealPreference)
        ? body.mealPreference
        : 'Vegetarian';

      let itemTitle = '';
      let itemDetails = {};
      let basePerGuest = 0;

      if (bookingType === 'tour') {
        const dest = DESTINATIONS.find(d => d.id === body.destinationId);
        if (!dest) {
          return sendJson(res, 400, { error: 'Selected destination was not found.' });
        }
        const planKey = ['silver', 'gold', 'platinum'].includes(body.planTier) ? body.planTier : 'gold';
        const planInfo = dest.plans[planKey];
        basePerGuest = planInfo.price;
        itemTitle = `${dest.name} — ${planInfo.label}`;
        itemDetails = {
          destinationId: dest.id,
          destinationName: dest.name,
          location: dest.location,
          duration: dest.duration,
          planTier: planKey,
          planLabel: planInfo.label,
          stayIncluded: planInfo.stay,
          foodIncluded: planInfo.meals,
          image: dest.image
        };
      } else {
        const flights = searchFlights({
          from: body.from || 'MAA',
          to: body.to || 'GOI',
          date: travelDate,
          passengers: travelers,
          cabin: body.cabin || 'economy'
        });
        const chosen = flights.find(f => f.flightNumber === body.flightNumber) || flights[0];
        basePerGuest = chosen.pricePerGuest;
        itemTitle = `${chosen.airline} (${chosen.flightNumber}): ${chosen.from.city} → ${chosen.to.city}`;
        itemDetails = {
          flightNumber: chosen.flightNumber,
          airline: chosen.airline,
          from: chosen.from,
          to: chosen.to,
          depart: chosen.depart,
          arrive: chosen.arrive,
          duration: chosen.duration,
          cabin: chosen.cabin,
          stayIncluded: body.addStay ? '1-Night Arrival Hotel Stay Added' : 'Flight Ticket (Hotel add-on optional)',
          foodIncluded: `In-flight ${mealPreference} Meal + Airport Refreshments`,
          image: '/assets/images/hero-aviation.jpg'
        };
      }

      const stayAddonCost = bookingType === 'flight' && body.addStay ? 3499 * travelers : 0;
      const subtotal = basePerGuest * travelers + stayAddonCost;

      let appliedPromo = null;
      let discount = 0;
      if (body.promoCode && String(body.promoCode).trim()) {
        const promoRes = validateOffer(body.promoCode, subtotal);
        if (promoRes.valid) {
          discount = promoRes.discount;
          appliedPromo = promoRes.code;
        }
      }

      const totalAmount = Math.max(0, subtotal - discount);

      const booking = {
        ref: generateBookingRef(),
        type: bookingType,
        title: itemTitle,
        customerName,
        email,
        phone,
        travelDate,
        travelers,
        mealPreference,
        specialNotes: String(body.specialNotes || '').trim().slice(0, 400),
        gift: {
          id: giftObj.id,
          name: giftObj.name,
          description: giftObj.description
        },
        details: itemDetails,
        pricing: {
          basePerGuest,
          stayAddonCost,
          subtotal,
          promoCode: appliedPromo,
          discount,
          totalAmount,
          currency: 'INR'
        },
        status: 'CONFIRMED',
        createdAt: new Date().toISOString()
      };

      const bookings = readBookings();
      bookings.push(booking);
      writeBookings(bookings);

      return sendJson(res, 201, {
        message: 'THANKYOU FOR YOUR BOOKING',
        booking
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  const bookingMatch = pathname.match(/^\/api\/bookings\/([A-Za-z0-9-]+)$/);
  if (bookingMatch) {
    const ref = bookingMatch[1].toUpperCase();
    const bookings = readBookings();
    const idx = bookings.findIndex(b => b.ref.toUpperCase() === ref);

    if (method === 'GET') {
      if (idx === -1) return sendJson(res, 404, { error: 'Booking reference not found.' });
      return sendJson(res, 200, { booking: bookings[idx] });
    }

    if (method === 'DELETE') {
      if (idx === -1) return sendJson(res, 404, { error: 'Booking reference not found.' });
      const [removed] = bookings.splice(idx, 1);
      writeBookings(bookings);
      return sendJson(res, 200, { deleted: true, ref: removed.ref });
    }
  }

  return sendJson(res, 404, { error: 'API route not found' });
}

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (urlObj.pathname.startsWith('/api/')) {
    return handleApi(req, res, urlObj);
  }
  return serveStatic(req, res, urlObj.pathname);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`GV Travels server running on http://localhost:${PORT}`);
});
