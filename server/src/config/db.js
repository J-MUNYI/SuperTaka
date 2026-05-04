const mongoose = require('mongoose')
const { mongoUri } = require('./env')

async function connectDatabase() {
  if (!mongoUri) {
    return null
  }

  return mongoose.connect(mongoUri)
}

module.exports = connectDatabase
