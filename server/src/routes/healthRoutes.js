const { Router } = require('express')

const router = Router()

router.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'supertaka-api',
  })
})

module.exports = router
