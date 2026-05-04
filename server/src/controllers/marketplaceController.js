const { listings, stats } = require('../data/marketplaceData')

function getMarketplace(req, res) {
  res.json({
    listings,
    stats,
  })
}

function getListingById(req, res) {
  const listing = listings.find((item) => item.id === req.params.id)

  if (!listing) {
    return res.status(404).json({ message: 'Listing not found' })
  }

  return res.json({ listing })
}

module.exports = {
  getListingById,
  getMarketplace,
}
