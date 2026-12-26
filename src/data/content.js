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

const TODO = '[Owner approval needed]';
export const LEGAL = {
  'privacy-policy': ['Privacy Policy', [['Information we collect', 'Name, contact details, delivery address and booking details that you give us.'], ['How we use it', 'To arrange, deliver and support your rental. We do not sell personal information.'], ['How long we keep it', `${TODO} retention period.`], ['Your requests', `To see, correct or delete your information, contact us. ${TODO} contact person.`]]],
  'terms': ['Terms and Conditions', [['Bookings', 'A request is not a confirmed booking until we confirm it.'], ['Prices', 'Prices are in Sri Lankan Rupees (LKR).'], ['Eligibility', `${TODO} minimum renter age and identification required.`]]],
  'rental-agreement': ['Rental Agreement', [['Care of equipment', 'Use equipment safely and only for its intended purpose.'], ['Return', 'Return all items by the agreed date in the condition received, allowing for normal wear.'], ['Responsibility', `${TODO} liability terms.`]]],
  'cancellation-policy': ['Cancellation Policy', [['Cancelling a booking', 'Contact us with your booking reference.'], ['Charges', `${TODO} notice periods and cancellation charges.`]]],
  'refund-policy': ['Refund Policy', [['Security deposit', 'Refunded after return and inspection, less any agreed deductions.'], ['Timing and method', `${TODO} refund time and method.`]]],
  'damage-policy': ['Equipment Damage and Loss Policy', [['Reporting', 'Report damage or loss as soon as possible.'], ['Charges', `${TODO} how repair and replacement costs are calculated.`]]],
};
