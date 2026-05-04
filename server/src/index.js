const app = require('./app')
const connectDatabase = require('./config/db')
const { port } = require('./config/env')

async function startServer() {
  await connectDatabase()

  app.listen(port, () => {
    console.log(`SuperTaka API running on port ${port}`)
  })
}

startServer().catch((error) => {
  console.error('Failed to start SuperTaka API')
  console.error(error)
  process.exit(1)
})
