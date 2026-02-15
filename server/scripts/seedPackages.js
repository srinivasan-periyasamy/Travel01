require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const db = require('../src/models');

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

const samplePackages = [
  {
    title: 'Kashmir Paradise',
    location_from: 'Delhi',
    location_to: 'Srinagar',
    description: 'Explore the valleys and lakes of Kashmir.',
    itinerary: ['Day 1: Arrival', 'Day 2: Dal Lake', 'Day 3: Gulmarg', 'Day 4: Pahalgam', 'Day 5: Departure'],
    travel_mode: 'Flight + Cab',
    hotel_info: '3-star hotel with breakfast',
    base_price: 25000,
    discount_percentage: 10,
    max_seats: 20,
    available_seats: 20,
    is_active: true,
  },
  {
    title: 'Goa Beach Tour',
    location_from: 'Mumbai',
    location_to: 'Goa',
    description: 'Sun, sand and fun in Goa.',
    itinerary: ['Day 1: Beach', 'Day 2: Water sports', 'Day 3: Old Goa', 'Day 4: Free day'],
    travel_mode: 'Flight',
    hotel_info: 'Beach resort',
    base_price: 18000,
    discount_percentage: 5,
    max_seats: 15,
    available_seats: 15,
    is_active: true,
  },
  {
    title: 'Rajasthan Heritage',
    location_from: 'Jaipur',
    location_to: 'Udaipur',
    description: 'Forts and palaces of Rajasthan.',
    itinerary: ['Day 1: Jaipur', 'Day 2: Jodhpur', 'Day 3: Udaipur', 'Day 4: Return'],
    travel_mode: 'Cab',
    hotel_info: 'Heritage stays',
    base_price: 22000,
    discount_percentage: 0,
    max_seats: 12,
    available_seats: 12,
    is_active: true,
  },
];

async function seed() {
  try {
    await db.sequelize.sync({ alter: true });
    for (const p of samplePackages) {
      const slug = slugify(p.title) + '-' + Date.now();
      const [pack] = await db.Package.findOrCreate({
        where: { title: p.title },
        defaults: { ...p, slug },
      });
      if (pack) console.log('Package:', pack.title);
    }
    console.log('Packages seeded.');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
