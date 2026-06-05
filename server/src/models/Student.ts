import { Schema, model, Document } from 'mongoose'

export interface IStudent extends Document {
  fullName: string   // Stored as L2(L1(plaintext))
  email: string      // Stored as L2(L1(plaintext))
  phone: string      // Stored as L2(L1(plaintext))
  dob: string        // Stored as L2(L1(plaintext))
  gender: string     // Stored as L2(L1(plaintext)) — no enum, value is ciphertext
  address: string    // Stored as L2(L1(plaintext))
  course: string     // Stored as L2(L1(plaintext))
  password: string   // Stored as L2(L1(plaintext))
  createdAt: Date
  updatedAt: Date
}

const studentSchema = new Schema<IStudent>(
  {
    // All fields stored as encrypted strings — no unique/enum constraints
    // because AES produces a different ciphertext each time (random IV),
    // so DB-level uniqueness checks would always fail. Uniqueness is
    // enforced manually in the controller using full decryption.
    fullName: { type: String, required: true },
    email:    { type: String, required: true },
    phone:    { type: String, required: true },
    dob:      { type: String, required: true },
    gender:   { type: String, required: true },
    address:  { type: String, required: true },
    course:   { type: String, required: true },
    password: { type: String, required: true },
  },
  { timestamps: true }
)

export const Student = model<IStudent>('Student', studentSchema)
