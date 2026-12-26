const place = (slug, name, location, text, gear) => ({ slug, name, location, text, gear });
export const DESTINATIONS = [
  place('ella', 'Ella', 'Badulla District', 'Hill-country town known for viewpoints and walks such as Little Adam’s Peak and Ella Rock.', ['camping-tents', 'sleeping-bags', 'backpacks']),
  place('knuckles', 'Knuckles Mountain Range', 'Kandy and Matale Districts', 'A rugged, misty range with forest trails. Weather can change quickly.', ['camping-tents', 'backpacks', 'lanterns']),
  place('horton-plains', 'Horton Plains', 'Nuwara Eliya District', 'A high-altitude national park known for World’s End. Mornings are cold.', ['sleeping-bags', 'backpacks']),
  place('meemure', 'Meemure', 'Kandy District', 'A remote village at the edge of the Knuckles range.', ['camping-tents', 'sleeping-mats', 'gas-stoves']),
  place('sinharaja', 'Sinharaja', 'South-west wet zone', 'A UNESCO-listed rainforest. Expect rain and leeches.', ['backpacks', 'lanterns']),
  place('kandy', 'Kandy', 'Central Province', 'A hill city and a convenient start for trips into the central highlands.', ['backpacks', 'camping-chairs']),
  place('nuwara-eliya', 'Nuwara Eliya', 'Central Province', 'Cool tea country. Pack warm layers for the night.', ['sleeping-bags', 'camping-tents']),
  place('belihuloya', 'Belihuloya', 'Ratnapura District', 'Streams and green valleys below the southern hills.', ['camping-tents', 'camping-chairs', 'gas-stoves']),
];

export const FAQS = [
  ['How do rentals work?', 'You choose equipment and dates, send a request, and we confirm availability with you.'],
  ['How is the rental period counted?', 'Each night between the start date and the return date counts as one day, with a minimum of one day. [Owner approval needed]'],
  ['Is a deposit required?', 'A refundable security deposit applies to some items. It is shown on each equipment page.'],
  ['How do returns work?', 'Return all items and accessories on the agreed date. We check them before refunding the deposit.'],
  ['What if equipment is damaged or lost?', 'Tell us as soon as possible. See the Equipment Damage and Loss Policy.'],
  ['What if I return late?', 'Contact us before the return date. Late fees may apply. [Owner approval needed]'],
  ['Can I cancel?', 'See the Cancellation Policy.'],
  ['Is delivery available?', 'Delivery areas and charges will be published before online booking opens.'],
  ['How can I pay?', 'Planned methods are bank transfer and cash on pickup.'],
];

