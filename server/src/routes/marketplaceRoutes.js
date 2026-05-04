const { Router } = require('express')
const { getListingById, getMarketplace } = require('../controllers/marketplaceController')

const router = Router()

router.get('/', getMarketplace)
router.get('/listings/:id', getListingById)

module.exports = router
