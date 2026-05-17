import mongoose from 'mongoose'

const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is not set in your .env file')
    }

    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    })
    console.log(`✅ MongoDB connected: ${conn.connection.host}`)
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`)
    console.error(`
MongoDB setup checklist:
1. In MongoDB Atlas, open Network Access and add your current IP address.
2. In Database Access, confirm the database user exists and the password is correct.
3. In .env, include a database name in MONGODB_URI, for example:
   mongodb+srv://<user>:<password>@<cluster>/supertaka?retryWrites=true&w=majority
4. If your password has symbols like @, /, :, or #, URL-encode it before putting it in the URI.
`)
    process.exit(1)
  }
}

export default connectDB
