import { Router } from 'express'
import { forwardGeocode, reverseGeocode } from '../utils/geocoding.js'

const router = Router()

router.get('/forward', async (req, res, next) => {
  try {
    const { q } = req.query
    if (!q || String(q).trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Search location is required.' })
    }

    const result = await forwardGeocode(String(q).trim())
    if (!result) {
      return res.status(404).json({ success: false, message: 'Location not found.' })
    }

    res.status(200).json({ success: true, location: result })
  } catch (err) {
    next(err)
  }
})

router.get('/reverse', async (req, res, next) => {
  try {
    const lat = parseFloat(req.query.lat)
    const lng = parseFloat(req.query.lng)

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return res.status(400).json({ success: false, message: 'Valid lat and lng are required.' })
    }

    const locationMeta = await reverseGeocode(lat, lng)
    res.status(200).json({ success: true, locationMeta })
  } catch (err) {
    next(err)
  }
})

export default router
