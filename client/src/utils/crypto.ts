import CryptoJS from 'crypto-js'

// Level 1 encryption key (frontend). In production, load from env.
const FRONTEND_KEY = import.meta.env.VITE_FRONTEND_ENCRYPTION_KEY || 'frontend-secret-key-32chars-here!'

/**
 * Encrypts a plain-text string using AES (Level 1).
 * Called BEFORE sending data to the backend.
 */
export function encryptL1(plainText: string): string {
  return CryptoJS.AES.encrypt(plainText, FRONTEND_KEY).toString()
}

/**
 * Decrypts a Level-1 AES encrypted string.
 * Called on data received from backend (which has already done L2 decrypt).
 */
export function decryptL1(cipherText: string): string {
  try {
    const bytes = CryptoJS.AES.decrypt(cipherText, FRONTEND_KEY)
    return bytes.toString(CryptoJS.enc.Utf8)
  } catch {
    return cipherText // return as-is if decryption fails
  }
}

// ALL fields are encrypted — including dob, gender, course
const ALL_ENCRYPT_FIELDS = ['fullName', 'email', 'phone', 'dob', 'gender', 'address', 'course', 'password']
const ALL_DECRYPT_FIELDS = ['fullName', 'email', 'phone', 'dob', 'gender', 'address', 'course']

/**
 * Encrypts ALL student fields (including dob, gender, course) with L1 before sending to backend.
 */
export function encryptStudentPayload<T extends Record<string, unknown>>(data: T): T {
  const encrypted = { ...data }
  for (const field of ALL_ENCRYPT_FIELDS) {
    if (field in encrypted && typeof encrypted[field] === 'string') {
      encrypted[field] = encryptL1(encrypted[field] as string)
    }
  }
  return encrypted
}

/**
 * Decrypts ALL student fields received from the backend (already L2 decrypted by server).
 */
export function decryptStudentPayload<T extends Record<string, unknown>>(data: T): T {
  const decrypted = { ...data }
  for (const field of ALL_DECRYPT_FIELDS) {
    if (field in decrypted && typeof decrypted[field] === 'string') {
      decrypted[field] = decryptL1(decrypted[field] as string)
    }
  }
  return decrypted
}
