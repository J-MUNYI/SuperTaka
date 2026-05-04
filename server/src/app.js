const cors = require('cors')
const express = require('express')
const { errorHandler, notFound } = require('./middleware/errorHandler')
const healthRoutes = require('./routes/healthRoutes')
const marketplaceRoutes = require('./routes/marketplaceRoutes')

const app = express()

app.use(cors())
app.use(express.json())

app.use('/api/health', healthRoutes)
app.use('/api/marketplace', marketplaceRoutes)

app.use(notFound)
app.use(errorHandler)

module.exports = app
