export const wasteTypes = [
  { label: 'Agricultural', tone: 'agri' },
  { label: 'Plastic', tone: 'plastic' },
  { label: 'Metal', tone: 'metal' },
  { label: 'E-waste', tone: 'ewaste' },
  { label: 'Organic', tone: 'organic' },
]

export const counties = ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru']

export const volumeOptions = ['Any volume', '<100 kg', '100-1000 kg', '>1 t']

export const sortOptions = [
  { label: 'Best AI match', value: 'match' },
  { label: 'Nearest first', value: 'distance' },
  { label: 'Newest first', value: 'newest' },
  { label: 'Lowest price', value: 'price' },
]

export const stats = [
  { value: '1,240', label: 'Active listings' },
  { value: '380+', label: 'Verified buyers' },
  { value: '94%', label: 'AI match rate' },
  { value: '52 t', label: 'Waste diverted' },
  { value: '12', label: 'Counties covered' },
]

export const listings = [
  {
    id: 'bagasse-kakamega',
    title: 'Sugarcane bagasse',
    quantity: '2,000 kg',
    type: 'Agricultural',
    tone: 'agri',
    seller: 'Kakamega Farm Co.',
    location: 'Kisumu',
    distance: '42 km',
    distanceKm: 42,
    posted: 'Today',
    postedRank: 0,
    description:
      'Dry bagasse from sugar processing. Good for biomass energy, animal feed, or composting. Available weekly.',
    price: 'KES 4/kg',
    priceValue: 4,
    terms: 'Negotiable · Pickup available',
    volumeBand: '>1 t',
    logistics: 'Pickup available',
    availability: 'Available weekly',
    minimumOrder: '500 kg minimum',
    verified: true,
    responseTime: 'Usually replies in 2 hrs',
    trades: 18,
    expires: 'Expires in 6 days',
    quality: 'Dry, loose-packed',
    match: 92,
    featured: true,
  },
  {
    id: 'hdpe-kenpoly',
    title: 'HDPE plastic offcuts',
    quantity: '500 kg',
    type: 'Plastic',
    tone: 'plastic',
    seller: 'Kenpoly Ltd.',
    location: 'Industrial Area, NBI',
    distance: '8 km',
    distanceKm: 8,
    posted: '2 days ago',
    postedRank: 2,
    description:
      'Clean HDPE offcuts from pipe manufacturing. Sorted and baled. Suitable for recycling into new pellets.',
    price: 'KES 28/kg',
    priceValue: 28,
    terms: 'Fixed · Delivery negotiable',
    volumeBand: '100-1000 kg',
    logistics: 'Delivery negotiable',
    availability: 'Ready now',
    minimumOrder: '200 kg minimum',
    verified: true,
    responseTime: 'Usually replies today',
    trades: 31,
    expires: 'Expires in 3 days',
    quality: 'Clean, sorted, baled',
    match: 78,
  },
  {
    id: 'cooking-oil-savannah',
    title: 'Used cooking oil',
    quantity: '800 L',
    type: 'Organic',
    tone: 'organic',
    seller: 'Savannah Restaurants',
    location: 'Westlands, NBI',
    distance: '11 km',
    distanceKm: 11,
    posted: '3 days ago',
    postedRank: 3,
    description:
      'Mixed vegetable oil from restaurant chain. Collected monthly. Ideal for biodiesel or soap making.',
    price: 'KES 35/L',
    priceValue: 35,
    terms: 'Monthly supply',
    volumeBand: '100-1000 kg',
    logistics: 'Recurring pickup',
    availability: 'Monthly supply',
    minimumOrder: '300 L minimum',
    verified: false,
    responseTime: 'Replies within 1 day',
    trades: 7,
    expires: 'Expires in 9 days',
    quality: 'Filtered, stored in drums',
    match: 85,
  },
]

export const aiInsights = [
  {
    title: 'Hot demand this week',
    body: 'Biomass processors near Kisumu are actively seeking sugarcane bagasse.',
  },
  {
    title: 'Price insight',
    body: 'HDPE offcuts are trading 12% above average this week.',
  },
  {
    title: 'Classify my waste',
    body: 'Upload a photo and SuperTaka AI can identify type, quality, and buyer fit.',
  },
]

export const testimonials = [
  {
    quote: 'SuperTaka helped us move bagasse every week instead of paying for storage overflow.',
    name: 'Achieng Odhiambo',
    role: 'Operations Lead, Kakamega Farm Co.',
  },
  {
    quote: 'The match score made supplier discovery much faster for our recycling team.',
    name: 'Brian Mwangi',
    role: 'Buyer, Nairobi Plastics Loop',
  },
  {
    quote: 'We listed once, got structured offers, and finally had a clean audit trail for reuse.',
    name: 'Njeri Wambui',
    role: 'Sustainability Manager',
  },
]

export const tickerItems = [
  'HDPE demand up 12% this week',
  'Kisumu biomass buyers need bagasse',
  '52 t diverted through SuperTaka',
  'Verified buyers active in 12 counties',
  'AI can classify waste from listing details',
]
