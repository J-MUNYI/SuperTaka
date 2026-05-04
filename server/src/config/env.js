require('dotenv').config()

module.exports = {
  mongoUri: process.env.MONGO_URI || '',
  nodeEnv: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 5000,
}
