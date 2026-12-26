// DEMO DATA for layout testing. Prices are NOT real. Phase 03 replaces this with D1.
export const CATEGORIES = [
  ['camping-tents', 'Camping Tents'], ['sleeping-bags', 'Sleeping Bags'], ['sleeping-mats', 'Sleeping Mats'],
  ['camping-chairs', 'Camping Chairs'], ['camping-tables', 'Camping Tables'], ['cooking-equipment', 'Cooking Equipment'],
  ['gas-stoves', 'Portable Gas Stoves'], ['camping-lights', 'Camping Lights'], ['lanterns', 'Lanterns'],
  ['backpacks', 'Backpacks'], ['hiking-equipment', 'Hiking Equipment'], ['power-stations', 'Portable Power Stations'],
  ['outdoor-accessories', 'Outdoor Accessories'], ['camping-bundles', 'Camping Bundles'],
].map(([slug, name]) => ({ slug, name }));

const item = (slug, category, name, daily, weekly, deposit, quantity, summary, specs, included) =>
  ({ slug, category, name, daily, weekly, deposit, quantity, summary, specs, included });

export const PRODUCTS = [
  item('2-person-dome-tent', 'camping-tents', '2-Person Dome Tent', 1500, 8000, 5000, 4, 'A compact tent for couples and solo travellers.', { Capacity: '2 people', Type: 'Dome' }, ['Tent body and rain cover', 'Poles and pegs', 'Carry bag']),
  item('4-person-family-tent', 'camping-tents', '4-Person Family Tent', 2500, 14000, 8000, 2, 'More room for families and small groups.', { Capacity: '4 people', Type: 'Family dome' }, ['Tent body and rain cover', 'Poles and pegs', 'Carry bag']),
  item('sleeping-bag', 'sleeping-bags', 'Sleeping Bag', 500, 2500, 2000, 10, 'A comfortable layer for cool nights.', { Shape: 'Envelope' }, ['Sleeping bag', 'Compression sack']),
  item('foam-sleeping-mat', 'sleeping-mats', 'Foam Sleeping Mat', 250, null, 1000, 10, 'Light padding between you and the ground.', { Material: 'Foam' }, ['Mat', 'Straps']),
  item('folding-camp-chair', 'camping-chairs', 'Folding Camp Chair', 400, 2000, 2000, 8, 'A foldable seat for the campsite.', { Type: 'Folding' }, ['Chair', 'Carry bag']),
  item('portable-gas-stove', 'gas-stoves', 'Portable Gas Stove', 600, 3000, 3000, 3, 'A small stove for camp cooking. Gas is not included.', { Burners: '1' }, ['Stove', 'Case']),
  item('led-lantern', 'lanterns', 'LED Camping Lantern', 300, 1500, 1500, 8, 'Area light for your camp after sunset.', { Light: 'LED' }, ['Lantern', 'Batteries']),
  item('trekking-backpack', 'backpacks', 'Trekking Backpack', 700, 3500, 3000, 5, 'Carry your gear on longer walks.', { Type: 'Frame backpack' }, ['Backpack', 'Rain cover']),
];

const pack = (slug, name, summary, discount, items) => ({ slug, name, summary, discount, items });
export const PACKAGES = [
  pack('solo', 'Solo Traveler Package', 'The basics for one.', 10, [['2-person-dome-tent', 1], ['sleeping-bag', 1], ['foam-sleeping-mat', 1]]),
  pack('couple', 'Couple Camping Package', 'Shelter, sleep and light for two.', 10, [['2-person-dome-tent', 1], ['sleeping-bag', 2], ['foam-sleeping-mat', 2], ['led-lantern', 1]]),
  pack('family', 'Family Camping Package', 'A base camp for four.', 12, [['4-person-family-tent', 1], ['sleeping-bag', 4], ['foam-sleeping-mat', 4], ['led-lantern', 2]]),
  pack('hiking', 'Hiking Package', 'For walkers who carry their camp.', 10, [['trekking-backpack', 1], ['2-person-dome-tent', 1], ['sleeping-bag', 1]]),
  pack('complete', 'Complete Camping Package', 'Camp, sit, cook and sleep.', 15, [['4-person-family-tent', 1], ['sleeping-bag', 4], ['foam-sleeping-mat', 4], ['folding-camp-chair', 4], ['portable-gas-stove', 1], ['led-lantern', 2]]),
];
