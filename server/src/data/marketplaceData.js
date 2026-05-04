const stats = [
  { value: '1,240', label: 'Active listings' },
  { value: '380+', label: 'Verified buyers' },
  { value: '94%', label: 'AI match rate' },
  { value: '52 t', label: 'Waste diverted' },
  { value: '12', label: 'Counties covered' },
]

const listings = [
  {
    id: 'bagasse-kakamega',
    title: 'Sugarcane bagasse',
    quantity: '2,000 kg',
    type: 'Agricultural',
    tone: 'agri',
    seller: 'Kakamega Farm Co.',
    location: 'Kisumu',
    distance: '42 km',
    posted: 'Today',
    description:
      'Dry bagasse from sugar processing. Good for biomass energy, animal feed, or composting. Available weekly.',
    price: 'KES 4/kg',
    terms: 'Negotiable · Pickup available',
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
    posted: '2 days ago',
    description:
      'Clean HDPE offcuts from pipe manufacturing. Sorted and baled. Suitable for recycling into new pellets.',
    price: 'KES 28/kg',
    terms: 'Fixed · Delivery negotiable',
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
    posted: '3 days ago',
    description:
      'Mixed vegetable oil from restaurant chain. Collected monthly. Ideal for biodiesel or soap making.',
    price: 'KES 35/L',
    terms: 'Monthly supply',
    match: 85,
  },
]

module.exports = {
  listings,
  stats,
}
