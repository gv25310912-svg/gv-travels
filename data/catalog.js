// GV Travels — Catalog Data (Destinations, Plans, Offers, Gifts, Flights)
const DESTINATIONS = [
  {
    id: 'taj-mahal',
    name: 'Taj Mahal & Royal Agra',
    location: 'Agra, India',
    category: 'most-visited',
    categoryLabel: 'Most Visited',
    featured: true,
    rating: 4.9,
    reviews: 12480,
    visitorsPerYear: '6.5M+ visitors/yr',
    duration: '3 Days / 2 Nights',
    image: '/assets/images/taj-mahal.jpg',
    gallery: [
      '/assets/images/taj-mahal.jpg',
      '/assets/images/jaipur-palace.jpg',
      '/assets/images/hero-aviation.jpg'
    ],
    videoUrl: '/assets/videos/taj-mahal.mp4',
    videoDurationSec: 300,
    tagline: 'Witness sunrise glow over marble majesty with private guided access, Mughlai feasts, and heritage suites.',
    highlights: [
      'Skip-the-line Sunrise Taj Mahal Entry',
      'Agra Fort & Mehtab Bagh Sunset View',
      'Private AC Chauffeur & Local Historian',
      'Curated Mughlai Royal Dinner Experience'
    ],
    foodIncluded: 'Daily breakfast buffet, traditional North Indian lunch & candlelit Mughlai dinner',
    stayIncluded: '5-Star Heritage Courtyard Suite overlooking gardens',
    plans: {
      silver: { label: 'Classic Explorer', price: 11999, stay: '3-Star Boutique Hotel', meals: 'Breakfast & Dinner' },
      gold: { label: 'Royal GV Package', price: 19999, stay: '5-Star Heritage Resort', meals: 'All Meals (Veg / Non-Veg)' },
      platinum: { label: 'Grand Sovereign', price: 32999, stay: 'Luxury Palace Suite + Flight', meals: 'Private Chef & All Meals' }
    },
    chapters: [
      { time: 0, title: 'Aerial Arrival into Agra', caption: 'Touch down smoothly as GV Travels welcomes you with private airport pickup and chilled welcome drinks.', image: '/assets/images/hero-aviation.jpg', kenBurns: 'zoom-in' },
      { time: 60, title: 'First Light at the Taj Mahal', caption: 'Enter before the crowds at golden sunrise. Watch the ivory marble shift from soft rose to brilliant gold.', image: '/assets/images/taj-mahal.jpg', kenBurns: 'pan-right' },
      { time: 135, title: 'Royal Mughlai Dining', caption: 'Savor handcrafted kebabs, saffron biryani, and warm hospitality arranged at every stop of your journey.', image: '/assets/images/jaipur-palace.jpg', kenBurns: 'zoom-out' },
      { time: 210, title: 'Rest in Heritage Luxury', caption: 'Unwind in hand-picked suites with plush bedding, quiet courtyards, and 24/7 GV concierge support.', image: '/assets/images/taj-mahal.jpg', kenBurns: 'pan-left' },
      { time: 265, title: 'End-of-Tour Gift Ceremony', caption: 'Before departure, receive your complimentary GV Keepsake Gift Box filled with authentic Agra treasures.', image: '/assets/images/hero-aviation.jpg', kenBurns: 'zoom-in' }
    ]
  },
  {
    id: 'goa-beach',
    name: 'Goa Sunset Sanctuary',
    location: 'Goa, India',
    category: 'most-popular',
    categoryLabel: 'Most Popular',
    featured: true,
    rating: 4.8,
    reviews: 9840,
    visitorsPerYear: '8.2M+ visitors/yr',
    duration: '4 Days / 3 Nights',
    image: '/assets/images/goa-beach.jpg',
    gallery: [
      '/assets/images/goa-beach.jpg',
      '/assets/images/kerala-munnar.jpg',
      '/assets/images/hero-aviation.jpg'
    ],
    videoUrl: '/assets/videos/goa-beach.mp4',
    videoDurationSec: 300,
    tagline: 'Private infinity-pool resorts, golden Arabian Sea sunsets, coastal seafood banquets, and curated island hops.',
    highlights: [
      'Private Beachfront Infinity Pool Stay',
      'Catamaran Sunset Cruise & Water Sports',
      'Old Goa Heritage & Spice Plantation Tour',
      'Live Acoustic Beachside Dinner Night'
    ],
    foodIncluded: 'Breakfast by the pool, Goan coastal lunch thalis & beachfront BBQ dinner',
    stayIncluded: 'Sea-facing Private Villa or 5-Star Coastal Resort',
    plans: {
      silver: { label: 'Classic Explorer', price: 14999, stay: 'Beachside Boutique Stay', meals: 'Breakfast & Dinner' },
      gold: { label: 'Royal GV Package', price: 24999, stay: 'Infinity Pool Ocean Resort', meals: 'All Meals + Sunset BBQ' },
      platinum: { label: 'Grand Sovereign', price: 39999, stay: 'Private Cliff Villa + Flight', meals: 'All-Inclusive Gourmet Dining' }
    },
    chapters: [
      { time: 0, title: 'Flying South to the Coast', caption: 'Glide above the twilight clouds on your GV-arranged flight directly into Goa.', image: '/assets/images/hero-aviation.jpg', kenBurns: 'pan-right' },
      { time: 60, title: 'Lantern-Lit Infinity Pools', caption: 'Check into your private ocean-facing resort where golden lanterns frame the Arabian Sea.', image: '/assets/images/goa-beach.jpg', kenBurns: 'zoom-in' },
      { time: 135, title: 'Coastal Culinary Feasts', caption: 'Enjoy authentic Goan curries, grilled catch-of-the-day, and pure vegetarian regional specialties.', image: '/assets/images/kerala-munnar.jpg', kenBurns: 'pan-left' },
      { time: 210, title: 'Golden Hour Relaxation', caption: 'Spend serene evenings swaying under coconut palms with zero itinerary stress—we arrange everything.', image: '/assets/images/goa-beach.jpg', kenBurns: 'zoom-out' },
      { time: 265, title: 'Souvenir Gifts at Farewell', caption: 'Take home hand-packed Goan spice hampers and your framed sunset portrait from GV Travels.', image: '/assets/images/hero-aviation.jpg', kenBurns: 'zoom-in' }
    ]
  },
  {
    id: 'kerala-munnar',
    name: 'Munnar & Kerala Backwaters',
    location: 'Kerala, India',
    category: 'most-beautiful',
    categoryLabel: 'Most Beautiful',
    featured: false,
    rating: 4.9,
    reviews: 8320,
    visitorsPerYear: '4.1M+ visitors/yr',
    duration: '5 Days / 4 Nights',
    image: '/assets/images/kerala-munnar.jpg',
    gallery: [
      '/assets/images/kerala-munnar.jpg',
      '/assets/images/goa-beach.jpg',
      '/assets/images/hero-aviation.jpg'
    ],
    videoUrl: '/assets/videos/kerala-munnar.mp4',
    videoDurationSec: 300,
    tagline: 'Drift through emerald palm-fringed backwaters on a private wooden houseboat and wake above misty tea hills.',
    highlights: [
      'Overnight Private Luxury Houseboat Stay',
      'Munnar Misty Tea Estate & Waterfall Trail',
      'Traditional Ayurvedic Wellness Session',
      'Kathakali Evening & Sadya Banana-Leaf Feast'
    ],
    foodIncluded: 'Freshly cooked onboard houseboat meals, Kerala Sadya feast & hill-station breakfast',
    stayIncluded: 'Luxury AC Houseboat + Misty Valley Estate Resort',
    plans: {
      silver: { label: 'Classic Explorer', price: 16499, stay: 'Deluxe Houseboat & Hill Hotel', meals: 'Breakfast & Dinner' },
      gold: { label: 'Royal GV Package', price: 27999, stay: 'Private Suite Boat + Tea Resort', meals: 'All Meals + Sadya Feast' },
      platinum: { label: 'Grand Sovereign', price: 44999, stay: 'Presidential Boat + Flight', meals: 'All Meals + Ayurveda Spa' }
    },
    chapters: [
      { time: 0, title: 'Touch Down in God’s Own Country', caption: 'Your scenic journey from emerald valleys to calm waters begins with effortless GV transfers.', image: '/assets/images/hero-aviation.jpg', kenBurns: 'zoom-in' },
      { time: 60, title: 'Private Houseboat Cruise', caption: 'Glide silently across golden mirror lakes bordered by swaying palms and misty mountain ridges.', image: '/assets/images/kerala-munnar.jpg', kenBurns: 'pan-right' },
      { time: 135, title: 'Fresh Onboard Kerala Meals', caption: 'Personal chefs prepare aromatic appam, coconut stew, and traditional banana-leaf Sadya just for you.', image: '/assets/images/kerala-munnar.jpg', kenBurns: 'zoom-out' },
      { time: 210, title: 'Sleep Under Calm Starlight', caption: 'Retire inside handcrafted teak cabins surrounded by gentle water ripples and mountain breezes.', image: '/assets/images/goa-beach.jpg', kenBurns: 'pan-left' },
      { time: 265, title: 'Artisan Tea & Gift Box', caption: 'Complete your tour with estate-picked Munnar tea tins and a bespoke GV keepsake album.', image: '/assets/images/kerala-munnar.jpg', kenBurns: 'zoom-in' }
    ]
  },
  {
    id: 'jaipur-palace',
    name: 'Jaipur Royal Heritage',
    location: 'Rajasthan, India',
    category: 'most-visited',
    categoryLabel: 'Most Visited',
    featured: false,
    rating: 4.8,
    reviews: 7650,
    visitorsPerYear: '5.4M+ visitors/yr',
    duration: '4 Days / 3 Nights',
    image: '/assets/images/jaipur-palace.jpg',
    gallery: [
      '/assets/images/jaipur-palace.jpg',
      '/assets/images/taj-mahal.jpg',
      '/assets/images/hero-aviation.jpg'
    ],
    videoUrl: '/assets/videos/jaipur-palace.mp4',
    videoDurationSec: 300,
    tagline: 'Step into gilded Rajput forts, glowing lakeside palaces, folk music nights, and regal royal Rajasthani dining.',
    highlights: [
      'Amber Fort Sound & Light Private Viewing',
      'Hawa Mahal, City Palace & Jantar Mantar',
      'Chauffeured Heritage Bazaar & Craft Walk',
      'Rajasthani Folk Dance & Royal Thali Dinner'
    ],
    foodIncluded: 'Royal Rajasthani breakfast, heritage courtyard lunch & Dal Baati thali gala dinner',
    stayIncluded: 'Restored Haveli Palace Hotel with rooftop pool',
    plans: {
      silver: { label: 'Classic Explorer', price: 13499, stay: 'Heritage Haveli Stay', meals: 'Breakfast & Dinner' },
      gold: { label: 'Royal GV Package', price: 22999, stay: '5-Star Palace Hotel', meals: 'All Meals + Royal Thali' },
      platinum: { label: 'Grand Sovereign', price: 36999, stay: 'Maharaja Suite + Flight', meals: 'All Meals + Private Folk Night' }
    },
    chapters: [
      { time: 0, title: 'Arrive in the Pink City', caption: 'Experience royal Indian hospitality the moment your GV Travels flight lands in Jaipur.', image: '/assets/images/hero-aviation.jpg', kenBurns: 'pan-left' },
      { time: 60, title: 'Amber Fort at Crimson Dusk', caption: 'Marvel at golden sandstone bastions glowing magnificently over the tranquil reflection of Maota Lake.', image: '/assets/images/jaipur-palace.jpg', kenBurns: 'zoom-in' },
      { time: 135, title: 'Feast Like Royalty', caption: 'Every meal is arranged with authentic regional spices, vegetarian royal thalis, and warm chai.', image: '/assets/images/taj-mahal.jpg', kenBurns: 'pan-right' },
      { time: 210, title: 'Palace Suites & Evening Rest', caption: 'Sleep comfortably in restored heritage havelis featuring hand-carved arches and quiet courtyards.', image: '/assets/images/jaipur-palace.jpg', kenBurns: 'zoom-out' },
      { time: 265, title: 'Handcrafted Royal Gifts', caption: 'Leave with a complimentary Rajasthani textile keepsake and brass memento from GV Travels.', image: '/assets/images/hero-aviation.jpg', kenBurns: 'zoom-in' }
    ]
  },
  {
    id: 'paris-eiffel',
    name: 'Paris Twilight Royale',
    location: 'Paris, France',
    category: 'most-beautiful',
    categoryLabel: 'Most Beautiful',
    featured: false,
    rating: 4.9,
    reviews: 6210,
    visitorsPerYear: '30M+ visitors/yr',
    duration: '6 Days / 5 Nights',
    image: '/assets/images/paris-eiffel.jpg',
    gallery: [
      '/assets/images/paris-eiffel.jpg',
      '/assets/images/hero-aviation.jpg',
      '/assets/images/jaipur-palace.jpg'
    ],
    videoUrl: '/assets/videos/paris-eiffel.mp4',
    videoDurationSec: 300,
    tagline: 'Romantic Seine terraces, glowing Eiffel Tower nights, curated Indian & French dining, and boutique Parisian stays.',
    highlights: [
      'Round-Trip International Flight Assistance',
      'Eiffel Tower Summit & Evening Seine Cruise',
      'Louvre Museum & Montmartre Guided Walk',
      'Daily Indian & Continental Gourmet Meals'
    ],
    foodIncluded: 'Artisanal Parisian breakfast, curated Indian/Veg-friendly lunches & Seine dinner',
    stayIncluded: '4-Star / 5-Star Central Parisian Boutique Hotel',
    plans: {
      silver: { label: 'Classic Explorer', price: 79999, stay: 'Central 4-Star Hotel', meals: 'Breakfast & Dinner' },
      gold: { label: 'Royal GV Package', price: 119999, stay: '5-Star Eiffel View Hotel', meals: 'All Meals + Seine Dinner' },
      platinum: { label: 'Grand Sovereign', price: 179999, stay: 'Luxury Suite + Business Flight', meals: 'All-Inclusive Private Dining' }
    },
    chapters: [
      { time: 0, title: 'International Departure', caption: 'Fly across continents in effortless comfort with GV Travels priority check-in and ticket handling.', image: '/assets/images/hero-aviation.jpg', kenBurns: 'zoom-in' },
      { time: 60, title: 'Golden Lights of the Eiffel Tower', caption: 'Watch Paris awaken at blue hour from an intimate Seine riverside terrace reserved for GV guests.', image: '/assets/images/paris-eiffel.jpg', kenBurns: 'pan-right' },
      { time: 135, title: 'Indian & French Gastronomy', caption: 'Never worry about food abroad—enjoy familiar Indian comforts alongside Parisian fine dining.', image: '/assets/images/paris-eiffel.jpg', kenBurns: 'zoom-out' },
      { time: 210, title: 'Boutique Parisian Comfort', caption: 'Rest peacefully steps away from iconic boulevards in soundproofed luxury suites.', image: '/assets/images/taj-mahal.jpg', kenBurns: 'pan-left' },
      { time: 265, title: 'End-of-Tour Keepsake Gift', caption: 'Celebrate your unforgettable international voyage with a GV engraved Paris memory box.', image: '/assets/images/paris-eiffel.jpg', kenBurns: 'zoom-in' }
    ]
  }
];

const PLANS = [
  {
    id: 'most-visited',
    badge: 'Most Visited',
    title: 'Iconic Heritage Trail',
    subtitle: 'Taj Mahal, Jaipur & India’s best-loved landmarks',
    priceFrom: 11999,
    duration: '3–4 Days',
    highlight: false,
    includes: [
      'Round-trip transit & popular monument entries',
      'Daily Breakfast, Lunch & Dinner arranged',
      '3-Star / 4-Star clean comfort hotel stay',
      'Dedicated local guide & photo stops',
      'Complimentary GV Travel Souvenir Gift'
    ]
  },
  {
    id: 'most-popular',
    badge: 'Most Popular',
    title: 'Royal GV Escape',
    subtitle: 'Our #1 booked tour + flight combo experience',
    priceFrom: 24999,
    duration: '4–5 Days',
    highlight: true,
    includes: [
      'Priority Flight + Resort transfer included',
      'All-Day Gourmet Meals (Veg / Non-Veg choice)',
      '5-Star Luxury Resort / Pool Villa stay',
      'Private AC vehicle & sunset cruise / VIP entry',
      'Premium GV Keepsake Gift Box + Photo Album'
    ]
  },
  {
    id: 'most-beautiful',
    badge: 'Most Beautiful',
    title: 'Scenic Sovereign Grand',
    subtitle: 'Kerala backwaters, Paris twilight & dream escapes',
    priceFrom: 44999,
    duration: '5–6 Days',
    highlight: false,
    includes: [
      'Curated flight tickets & concierge lounge',
      'Private chef dining & cultural feast nights',
      'Luxury houseboat / Eiffel-view suite sleep',
      'Full 5-min pre-tour preview & flexible dates',
      'Signature Artisan Hamper + Framed Portrait Gift'
    ]
  }
];

const OFFERS = [
  {
    code: 'GVFIRST15',
    title: 'First Journey Special',
    discountText: '15% OFF',
    type: 'percent',
    value: 15,
    maxDiscount: 12000,
    minAmount: 10000,
    description: 'Flat 15% off on your first tour package or flight ticket booking with GV Travels.'
  },
  {
    code: 'ROYAL20',
    title: 'Royal Package Flash Deal',
    discountText: '20% OFF',
    type: 'percent',
    value: 20,
    maxDiscount: 20000,
    minAmount: 22000,
    description: 'Upgrade to our Most Popular Royal GV Package and unlock 20% instant savings.'
  },
  {
    code: 'COUPLE3000',
    title: 'Couple Escape Bonus',
    discountText: '₹3,000 OFF',
    type: 'flat',
    value: 3000,
    maxDiscount: 3000,
    minAmount: 15000,
    description: 'Book for 2 or more guests and enjoy a romantic candlelit dinner plus ₹3,000 off.'
  },
  {
    code: 'FAMILY25',
    title: 'Grand Family & Group Offer',
    discountText: '25% OFF',
    type: 'percent',
    value: 25,
    maxDiscount: 30000,
    minAmount: 45000,
    description: 'Travel together, save bigger. Includes free gift boxes for every family member.'
  }
];

const GIFTS = [
  {
    id: 'keepsake-box',
    name: 'GV Royal Keepsake Box',
    description: 'Matte-black ribboned box with brass compass, travel journal & branded GV lapel pin.'
  },
  {
    id: 'photo-album',
    name: 'Custom Framed Tour Album',
    description: 'Printed photo highlights from your trip inside a velvet-lined memory album.'
  },
  {
    id: 'artisan-hamper',
    name: 'Local Artisan Treasure Hamper',
    description: 'Hand-picked destination specialties — estate teas, royal spices, or handcrafted souvenirs.'
  },
  {
    id: 'merch-kit',
    name: 'GV Executive Flight Kit',
    description: 'Luxury neck pillow, insulated travel flask, luggage tag & silk eye mask.'
  }
];

const AIRPORTS = [
  { code: 'MAA', city: 'Chennai' },
  { code: 'BLR', city: 'Bengaluru' },
  { code: 'BOM', city: 'Mumbai' },
  { code: 'DEL', city: 'New Delhi' },
  { code: 'HYD', city: 'Hyderabad' },
  { code: 'COK', city: 'Kochi' },
  { code: 'GOI', city: 'Goa' },
  { code: 'JAI', city: 'Jaipur' },
  { code: 'AGR', city: 'Agra' },
  { code: 'CDG', city: 'Paris' },
  { code: 'DXB', city: 'Dubai' },
  { code: 'SIN', city: 'Singapore' }
];

const FLIGHT_TEMPLATES = [
  { id: 'GV-101', airline: 'GV Royal Air', depart: '06:20', arrive: '08:55', duration: '2h 35m', stops: 'Non-stop', baseFare: 4299, perks: 'Hot meal & 25kg bag' },
  { id: 'GV-204', airline: 'IndiGo Express', depart: '10:15', arrive: '13:05', duration: '2h 50m', stops: 'Non-stop', baseFare: 3799, perks: 'Refreshment & priority gate' },
  { id: 'GV-318', airline: 'Air India Vista', depart: '15:40', arrive: '18:20', duration: '2h 40m', stops: 'Non-stop', baseFare: 4899, perks: 'Full meal & lounge access' },
  { id: 'GV-509', airline: 'GV Twilight Jet', depart: '20:10', arrive: '22:45', duration: '2h 35m', stops: 'Non-stop', baseFare: 5399, perks: 'Fine dining & chauffeur pickup' }
];

const INTERNATIONAL_CODES = new Set(['CDG', 'DXB', 'SIN']);

function searchFlights({ from = 'MAA', to = 'GOI', date, passengers = 1, cabin = 'economy' }) {
  const fromCode = String(from).toUpperCase();
  const toCode = String(to).toUpperCase();
  const pax = Math.max(1, Math.min(12, parseInt(passengers, 10) || 1));
  const isIntl = INTERNATIONAL_CODES.has(fromCode) || INTERNATIONAL_CODES.has(toCode);

  const cabinMultiplier = cabin === 'business' ? 2.4 : cabin === 'first' ? 3.8 : 1;
  const routeMultiplier = isIntl ? 6.2 : 1;

  const fromObj = AIRPORTS.find(a => a.code === fromCode) || { code: fromCode, city: fromCode };
  const toObj = AIRPORTS.find(a => a.code === toCode) || { code: toCode, city: toCode };

  return FLIGHT_TEMPLATES.map((tpl, idx) => {
    const hashShift = ((fromCode.charCodeAt(0) + toCode.charCodeAt(0) + idx * 17) % 900);
    const pricePerGuest = Math.round((tpl.baseFare * routeMultiplier + hashShift) * cabinMultiplier);
    const duration = isIntl
      ? `${8 + (idx % 3)}h ${15 + idx * 10}m`
      : tpl.duration;
    return {
      flightId: `${tpl.id}-${fromCode}${toCode}`,
      flightNumber: tpl.id,
      airline: tpl.airline,
      from: fromObj,
      to: toObj,
      date: date || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      depart: tpl.depart,
      arrive: isIntl ? ['14:35', '19:40', '00:55', '05:25'][idx] : tpl.arrive,
      duration,
      stops: isIntl && idx % 2 === 1 ? '1 Stop (DXB)' : tpl.stops,
      cabin,
      passengers: pax,
      perks: tpl.perks,
      pricePerGuest,
      totalEstimate: pricePerGuest * pax,
      giftIncluded: 'GV Executive Flight Kit included at tour end'
    };
  });
}

function validateOffer(code, amount) {
  const cleanCode = String(code || '').trim().toUpperCase();
  if (!cleanCode) {
    return { valid: false, message: 'Enter a promo code to apply.' };
  }
  const offer = OFFERS.find(o => o.code === cleanCode);
  if (!offer) {
    return { valid: false, message: `Promo code "${cleanCode}" is not valid.` };
  }
  const numericAmount = Math.max(0, Number(amount) || 0);
  if (numericAmount < offer.minAmount) {
    return {
      valid: false,
      message: `${offer.code} requires a minimum booking of ₹${offer.minAmount.toLocaleString('en-IN')}.`
    };
  }
  let discount = 0;
  if (offer.type === 'percent') {
    discount = Math.round((numericAmount * offer.value) / 100);
    if (offer.maxDiscount) discount = Math.min(discount, offer.maxDiscount);
  } else {
    discount = Math.min(offer.value, numericAmount);
  }
  return {
    valid: true,
    code: offer.code,
    title: offer.title,
    discount,
    finalAmount: Math.max(0, numericAmount - discount),
    message: `${offer.discountText} applied! You saved ₹${discount.toLocaleString('en-IN')}.`
  };
}

module.exports = {
  DESTINATIONS,
  PLANS,
  OFFERS,
  GIFTS,
  AIRPORTS,
  searchFlights,
  validateOffer
};
