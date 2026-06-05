import CryptoJS from 'crypto-js'

// Backend (Level-2) encryption key — must be 32 chars for AES-256
const BACKEND_KEY: string = process.env.BACKEND_ENCRYPTION_KEY ?? 'backend-secret-key-32chars-here!!'
const FRONTEND_KEY: string = process.env.VITE_FRONTEND_ENCRYPTION_KEY ?? 'frontend-secret-key-32chars-here!'

/**
 * Applies Level-2 AES encryption on top of already L1-encrypted data.
 * Used when STORING data in MongoDB.
 */
export function encryptL2(l1CipherText: string): string {
  return CryptoJS.AES.encrypt(l1CipherText, BACKEND_KEY).toString()
}

/**
 * Removes Level-2 encryption, returning L1-encrypted text.
 * Used when READING from MongoDB before sending to client.
 */
export function decryptL2(l2CipherText: string): string {
  try {
    const bytes = CryptoJS.AES.decrypt(l2CipherText, BACKEND_KEY)
    return bytes.toString(CryptoJS.enc.Utf8)
  } catch {
    return l2CipherText
  }
}

/**
 * Removes Level-1 encryption (frontend layer), returning plain text.
 * Used server-side only for uniqueness checks (email duplicate detection).
 */
export function decryptL1(l1CipherText: string): string {
  try {
    const bytes = CryptoJS.AES.decrypt(l1CipherText, FRONTEND_KEY)
    return bytes.toString(CryptoJS.enc.Utf8)
  } catch {
    return l1CipherText
  }
}

/**
 * Full decrypt: L2 then L1 → plain text.
 * Used for comparing stored values against incoming values (e.g. email uniqueness).
 */
export function decryptFull(l2l1CipherText: string): string {
  return decryptL1(decryptL2(l2l1CipherText))
}

// ALL student string fields are encrypted (including dob, gender, course)
const ALL_ENCRYPT_FIELDS = ['fullName', 'email', 'phone', 'dob', 'gender', 'address', 'course', 'password'] as const
const ALL_DECRYPT_FIELDS = ['fullName', 'email', 'phone', 'dob', 'gender', 'address', 'course'] as const

/**
 * Encrypt ALL student fields with L2 (they already have L1 from frontend).
 */
export function encryptStudentForStorage(data: Record<string, unknown>): Record<string, unknown> {
  const result = { ...data }
  for (const field of ALL_ENCRYPT_FIELDS) {
    if (field in result && typeof result[field] === 'string') {
      result[field] = encryptL2(result[field] as string)
    }
  }
  return result
}

/**
 * L2-decrypt ALL student fields, returning L1-encrypted text for the client to decrypt.
 * Password is never returned.
 */
export function decryptStudentForClient(data: Record<string, unknown>): Record<string, unknown> {
  const result = { ...data }
  for (const field of ALL_DECRYPT_FIELDS) {
    if (field in result && typeof result[field] === 'string') {
      result[field] = decryptL2(result[field] as string)
    }
  }
  // Password is never returned to client
  delete result.password
  return result
}
