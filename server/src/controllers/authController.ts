import { Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import CryptoJS from 'crypto-js'
import { Admin } from '../models/Admin'

const JWT_SECRET: string = process.env.JWT_SECRET ?? 'jwt-super-secret-key-change-in-prod'
const FRONTEND_KEY: string = process.env.VITE_FRONTEND_ENCRYPTION_KEY ?? 'frontend-secret-key-32chars-here!'

/**
 * Decrypts L1 (frontend encryption) to get plain password.
 */
function decryptL1(cipherText: string): string {
  try {
    const bytes = CryptoJS.AES.decrypt(cipherText, FRONTEND_KEY)
    return bytes.toString(CryptoJS.enc.Utf8)
  } catch {
    return cipherText
  }
}

// POST /api/auth/login
export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password: encryptedPassword } = req.body as { email: string; password: string }

    if (!email || !encryptedPassword) {
      res.status(400).json({ success: false, message: 'Email and password required' })
      return
    }

    // Decrypt the L1-encrypted password from client
    const plainPassword = decryptL1(encryptedPassword)

    // Find admin user
    const admin = await Admin.findOne({ email: email.toLowerCase().trim() })
    if (!admin) {
      res.status(401).json({ success: false, message: 'Invalid credentials' })
      return
    }

    // Compare with bcrypt hash
    const valid = await bcrypt.compare(plainPassword, admin.passwordHash)
    if (!valid) {
      res.status(401).json({ success: false, message: 'Invalid credentials' })
      return
    }

    const token = jwt.sign(
      { id: admin._id.toString(), email: admin.email, name: admin.name },
      JWT_SECRET,
      { expiresIn: '8h' }
    )

    res.json({
      success: true,
      data: {
        token,
        user: { id: admin._id.toString(), email: admin.email, name: admin.name },
      },
    })
  } catch (err) {
    console.error('login error:', err)
    res.status(500).json({ success: false, message: 'Internal server error' })
  }
}
