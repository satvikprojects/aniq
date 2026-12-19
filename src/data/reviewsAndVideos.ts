export interface ReviewItem {
  id: string;
  author: string;
  branch: string;
  service: string;
  rating: number;
  quote: string;
  source: string;
}

export interface VideoReelItem {
  id: string;
  title: string;
  duration: string;
  category: string;
  branch: string;
  imageKey: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export const CUSTOMER_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    author: 'Karthik R.',
    branch: 'Kothapet',
    service: 'Haircut, Beard & D-Tan',
    rating: 5,
    quote: 'Clean floor, polite stylists who listen before cutting, and genuinely fair pricing compared to other studios around New Nagole Main Road.',
    source: 'Directory sentiment summary',
  },
  {
    id: 'rev-2',
    author: 'Mounika S.',
    branch: 'Kothapet',
    service: 'Private Ladies Parlour',
    rating: 5,
    quote: 'Having a separate closed ladies room makes a huge difference. Calm lighting, spotless towels, and transparent rates for RICA waxing and facials.',
    source: 'Directory sentiment summary',
  },
  {
    id: 'rev-3',
    author: 'Sai Teja V.',
    branch: 'Kothapet',
    service: 'Minimal Band Tattoo',
    rating: 5,
    quote: 'Fresh sealed single-use needles opened right in front of me. Line precision was crisp and the studio feels hygienic and relaxed.',
    source: 'Directory sentiment summary',
  },
  {
    id: 'rev-4',
    author: 'Harshitha P.',
    branch: 'Vanasthalipuram',
    service: 'Hair Spa & Clean-Up',
    rating: 5,
    quote: 'Booked ahead to skip the evening rush. Walked straight in, got genuine L’Oréal spa care, and left without feeling rushed.',
    source: 'Directory sentiment summary',
  },
];

export const VIDEO_REELS: VideoReelItem[] = [
  {
    id: 'vid-1',
    title: 'Inside the 6-chair emerald floor',
    duration: '0:38',
    category: 'Studio Tour',
    branch: 'Kothapet',
    imageKey: 'kothapetMainFront',
  },
  {
    id: 'vid-2',
    title: 'Precision fade & beard craft',
    duration: '0:42',
    category: 'Transformation',
    branch: 'Kothapet',
    imageKey: 'editorialGrooming',
  },
  {
    id: 'vid-3',
    title: 'Our private enclosed ladies room',
    duration: '0:31',
    category: 'Women’s Suite',
    branch: 'Kothapet',
    imageKey: 'kothapetLadies',
  },
  {
    id: 'vid-4',
    title: 'Sterile single-use tattoo workflow',
    duration: '0:46',
    category: 'Tattoo Studio',
    branch: 'Kothapet',
    imageKey: 'editorialTattoo',
  },
];

export const AEO_FAQS: FaqItem[] = [
  {
    q: 'How much is a men’s haircut at ANIQ Kothapet?',
    a: 'Any men’s haircut starts at ₹169. Shaving or beard trimming is ₹100, or combine both in Combo M1 for ₹199 (plus online bookings receive an extra 5% off eligible services).',
  },
  {
    q: 'Where exactly is ANIQ Kothapet located and where do I park?',
    a: 'We are on the 1st Floor of New Nagole Main Road, Kothapet, Hyderabad 500035 — right above Sri Rama Reddy Sweets and beside Homeocare International. Victoria Memorial and Nagole Metro stations are nearby with paid smart parking when street frontage is full.',
  },
  {
    q: 'Does ANIQ Kothapet have a private room for women?',
    a: 'Yes. Kothapet features a dedicated, enclosed Private Ladies Parlour equipped with its own styling chair, facial/waxing bed, basin, and air-conditioning for full privacy.',
  },
  {
    q: 'How are tattoos priced and is it hygienic?',
    a: 'Permanent black & grey tattoos start at ₹350 per inch, name/lettering from ₹999, colour from ₹499, bands at ₹3,999, and portraits from ₹4,999. Every session uses fresh, single-use sterile needles opened in front of the client.',
  },
  {
    q: 'Do I have to pay online when booking a time slot?',
    a: 'No. Online booking locks your time slot, calculates your online & group discounts, and issues a Digital Booking Pass immediately. Payment happens at the salon counter after your service via Cash, UPI, or Card.',
  },
  {
    q: 'Can I book for multiple friends or family members with different services?',
    a: 'Yes. Use the Person 1, Person 2, and + Add Person tabs anywhere across Menu, Packages, Virtual Studio, and Booking. Extra people unlock +5% group savings per added guest (capped at 15% on eligible services; 25% total invoice cap).',
  },
];
