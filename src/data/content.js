// Text supplied by the business owner (policy files dated 30 December 2026).
// A section is [heading, text] or [heading, [points]] or [heading, intro, [points]].
export const BRAND = 'Camploverrentals.lk';
const DATE = 'December 30, 2026';

export const ABOUT = `${BRAND} is your go-to outdoor gear partner in Sri Lanka. Whether you're hiking the misty trails of Ella, setting up camp in Knuckles, or chasing stars by the coast, we supply reliable, trail-tested camping equipment for sale and rent. Quality gear, fair prices, and local advice—so you can focus on the adventure.`;

export const LEGAL = {
  'privacy-policy': { title: 'Privacy Policy', date: DATE, sections: [
    ['', `At ${BRAND}, we respect your privacy and are committed to protecting your personal information in accordance with Sri Lanka’s Personal Data Protection Act (PDPA) and standard best practices.`],
    ['Information We Collect', 'When you buy or rent from us, we may collect:', ['Your name, phone number, email address, and delivery address.', 'A copy or details of your National Identity Card (NIC) or Passport (strictly for equipment rentals to verify identity).', 'Payment confirmation details (we do not store full credit/debit card numbers; payments are processed through secure third-party gateways).']],
    ['How We Use Your Information', 'We use your information to:', ['Process and deliver your orders or manage your rental bookings.', 'Verify your identity for gear rentals and prevent fraud.', 'Send order updates, pickup reminders, or respond to your inquiries.', 'Improve our products, website, and customer service.']],
    ['Sharing Your Information', 'We do not sell or trade your personal data. We only share necessary details (such as your name, phone number, and address) with trusted delivery partners/couriers in Sri Lanka to complete your order, or when required by Sri Lankan law.'],
    ['Data Security & Retention', 'We take reasonable steps to keep your data secure. Copies of NIC/Passport details collected for rentals are retained only as long as necessary to complete the rental agreement and resolve any pending claims, after which they are securely deleted.'],
    ['ID Copies Uploaded on This Website', 'Uploading a copy of your ID with a booking is optional. Only our staff can open it. It is deleted automatically 30 days after the booking is marked returned or cancelled.'],
    ['Your Rights & Contact', 'You may request to access, update, or delete your personal information by contacting us at hasantha2233@gmail.com or +94 71 434 2478.'],
  ] },
  terms: { title: 'Terms and Conditions', date: DATE, sections: [
    ['', `Welcome to ${BRAND}. By accessing our website, purchasing products, or renting equipment from us, you agree to the following terms:`],
    ['1. Products & Pricing', 'All prices are listed in Sri Lankan Rupees (LKR) and are subject to change without prior notice. Product colors may vary slightly from photos due to lighting and screen settings.'],
    ['2. Orders & Payment', 'Orders are confirmed only once full payment (or the required booking deposit for rentals) is received. We reserve the right to cancel any order due to stock unavailability or pricing errors, with a full refund issued to you.'],
    ['3. Delivery', 'We deliver island-wide via our courier partners. Estimated delivery times are guidelines and not guaranteed; delays caused by weather, public holidays, or courier issues are outside our control.'],
    ['4. Limitation of Liability', `Camping and outdoor activities involve inherent risks. ${BRAND} is not liable for any injury, accident, property damage, or loss resulting from the use or misuse of equipment purchased or rented from us.`],
    ['5. Governing Law', 'These terms are governed by the laws of the Democratic Socialist Republic of Sri Lanka.'],
  ] },
  // The supplied file had blanks for amounts and times. They are worded without figures until the owner gives them.
  'rental-agreement': { title: 'Rental Agreement', sections: [
    ['', `By renting camping equipment from ${BRAND}, you ("the Renter") agree to the following:`],
    ['Identification & Deposit', 'A valid Sri Lankan NIC, Driver’s License, or Passport is required along with a refundable security deposit before any gear is released. The deposit amount is shown for your booking.'],
    ['Rental Period', 'The rental period begins on the agreed pickup/delivery date and ends on the agreed return date, by the return time agreed with you.'],
    ['Late Returns', 'Late returns without prior approval will be charged per day overdue until the gear is returned. Ask us for the late rate before you book.'],
    ['Proper Use & Care', 'You agree to use the equipment strictly for its intended outdoor/camping purpose. Please do not cook inside tents, keep gear away from open campfires/embers, and avoid dragging tents or sleeping mats on rough/sharp surfaces.'],
    ['Cleaning', 'Please shake out dirt, grass, and sand before returning. You do not need to wash sleeping bags or machine-wash tents (this can damage waterproofing). Normal outdoor dust is fine; excessive mud, food stains, or wet/moldy gear may incur a cleaning fee.'],
    ['Condition Check', 'Gear should be inspected upon pickup/delivery. Any pre-existing damage must be reported immediately via WhatsApp (+94 71 434 2478) with photos before leaving or on the same day of receipt.'],
  ] },
  'cancellation-policy': { title: 'Cancellation Policy', sections: [
    ['For Retail Purchases (Items Bought)', ['Orders can be cancelled for a full refund if you notify us before the order has been dispatched/handed over to the courier.', 'Once an order is dispatched, it cannot be cancelled, though you may request a return under our Refund Policy once delivered.']],
    ['For Equipment Rentals', ['7 or more days before pickup date: 100% refund of your booking payment (or full rescheduling credit).', '3 to 6 days before pickup date: 50% refund, or 100% store credit valid for 3 months to reschedule.', 'Less than 48 hours before pickup date / No-show: Booking deposit is non-refundable.', 'Weather / Force Majeure: If extreme weather (such as official DMC landslide/flood warnings) closes your campsite, contact us as soon as possible—we will gladly reschedule your booking free of charge.']],
  ] },
  'refund-policy': { title: 'Refund Policy', sections: [
    ['Retail Purchases', ['Defective or Wrong Items: If you receive a damaged, defective, or incorrect item, contact us within 48 hours of delivery with clear photos/video. We will replace it or issue a full refund, including delivery fees.', 'Change of Mind: Unused, unopened items in their original packaging with tags intact may be returned within 7 days of delivery for an exchange or store credit. Return courier costs are borne by the customer.', 'Non-Returnable Items: Used items, gas canisters, hygiene products (such as used sleeping bag liners), and clearance/sale items are non-refundable unless defective.']],
    ['Rental Security Deposits & Refunds', ['Security deposits are refunded within 24–48 hours after the returned equipment has been inspected and confirmed complete and undamaged.', 'Approved refunds are processed via bank transfer to your provided Sri Lankan bank account (or back to the original payment method).']],
  ] },
  'damage-policy': { title: 'Equipment Damage and Loss Policy', sections: [
    ['', 'While normal wear and tear (such as light dust, minor scuffs on tent pegs, or slight grass stains) is always covered by us, the Renter is responsible for the equipment from pickup until its safe return.'],
    ['Repairable Damage', 'If gear is returned with repairable damage (e.g., bent tent pole, broken buckle, torn mesh, ripped rainfly, or damaged zipper), the Renter will be charged the actual cost of repair or replacement parts.'],
    ['Unrepairable Damage or Lost Items', 'If an item is lost, stolen, burned by campfire sparks, heavily stained with mold/resin, or damaged beyond repair, the Renter will be charged the current replacement value of the item.'],
    ['Missing Accessories', 'Missing smaller items (such as tent pegs, guy lines, carrying bags, or headlamp straps) will be charged at their individual replacement cost.'],
    ['Deposit Deductions', 'Any applicable repair, cleaning, or replacement fees will be deducted from the security deposit. If the total cost exceeds the deposit amount, the Renter agrees to settle the remaining balance within 3 business days.'],
  ] },
};
