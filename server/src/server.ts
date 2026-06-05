import 'dotenv/config'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import app from './app'
import { Admin } from './models/Admin'

const PORT = parseInt(process.env.PORT ?? '5000', 10)
const MONGODB_URI = process.env.MONGODB_URI ?? 'mongodb://localhost:27017/student_db'

async function seedAdmin(): Promise<void> {
  const existing = await Admin.findOne({ email: 'admin@portal.com' })
  if (!existing) {
    const passwordHash = await bcrypt.hash('admin123', 12)
    await Admin.create({
      name: 'Admin',
      email: 'admin@portal.com',
      passwordHash,
    })
    console.log('✅ Default admin seeded: admin@portal.com / admin123')
  }
}

async function bootstrap(): Promise<void> {
  try {
    await mongoose.connect(MONGODB_URI)
    console.log('✅ MongoDB connected:', MONGODB_URI)

    await seedAdmin()

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`)
      console.log(`📋 API docs: http://localhost:${PORT}/api/health`)
    })
  } catch (err) {
    console.error('❌ Failed to start server:', err)
    process.exit(1)
  }
}

void bootstrap()
