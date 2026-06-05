import { Request, Response } from 'express'
import { Student } from '../models/Student'
import {
  encryptStudentForStorage,
  decryptStudentForClient,
  decryptFull,
  decryptL1,
} from '../utils/crypto'

// POST /api/register
export async function registerStudent(req: Request, res: Response): Promise<void> {
  try {
    const { fullName, email, phone, dob, gender, address, course, password } =
      req.body as Record<string, string>

    if (!fullName || !email || !phone || !dob || !gender || !address || !course || !password) {
      res.status(400).json({ success: false, message: 'All fields are required' })
      return
    }

    // ── Email uniqueness check ──────────────────────────────────────────────
    // Incoming email is L1(plaintext). Stored email is L2(L1(plaintext)).
    // Decrypt incoming with L1 → plaintext for comparison.
    // Decrypt stored with decryptFull (L2 then L1) → plaintext for comparison.
    const incomingPlainEmail = decryptL1(email)

    const existingStudents = await Student.find({}, 'email').lean()
    const emailExists = existingStudents.some((s) => {
      const storedPlain = decryptFull(s.email as string)
      return storedPlain === incomingPlainEmail
    })

    if (emailExists) {
      res.status(409).json({ success: false, message: 'Email already registered' })
      return
    }

    // ── Encrypt ALL fields with L2 (on top of incoming L1) and store ───────
    const encrypted = encryptStudentForStorage({
      fullName, email, phone, dob, gender, address, course, password,
    })

    const student = new Student({
      fullName: encrypted.fullName,
      email:    encrypted.email,
      phone:    encrypted.phone,
      dob:      encrypted.dob,
      gender:   encrypted.gender,
      address:  encrypted.address,
      course:   encrypted.course,
      password: encrypted.password,
    })

    await student.save()

    res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      data: { id: student._id },
    })
  } catch (err) {
    console.error('registerStudent error:', err)
    res.status(500).json({ success: false, message: 'Internal server error' })
  }
}

// GET /api/students
export async function getAllStudents(_req: Request, res: Response): Promise<void> {
  try {
    const students = await Student.find({}, '-__v').lean()

    // L2-decrypt every field; client will L1-decrypt to get plaintext
    const decrypted = students.map((s) =>
      decryptStudentForClient(s as unknown as Record<string, unknown>)
    )

    res.json({ success: true, data: decrypted })
  } catch (err) {
    console.error('getAllStudents error:', err)
    res.status(500).json({ success: false, message: 'Internal server error' })
  }
}

// PUT /api/student/:id
export async function updateStudent(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params
    const body = req.body as Record<string, string>

    const updateData: Record<string, unknown> = {}

    // ALL student fields are accepted and encrypted
    const allFields = ['fullName', 'email', 'phone', 'dob', 'gender', 'address', 'course', 'password']
    for (const field of allFields) {
      if (body[field]) updateData[field] = body[field]
    }

    // If email is being changed, check uniqueness against other records
    if (body.email) {
      const incomingPlainEmail = decryptL1(body.email)
      const others = await Student.find({ _id: { $ne: id } }, 'email').lean()
      const emailTaken = others.some((s) => decryptFull(s.email as string) === incomingPlainEmail)
      if (emailTaken) {
        res.status(409).json({ success: false, message: 'Email already in use by another student' })
        return
      }
    }

    // Apply L2 encryption to all provided fields
    const encrypted = encryptStudentForStorage(updateData)

    const updated = await Student.findByIdAndUpdate(
      id,
      { $set: encrypted },
      { new: true }
    ).lean()

    if (!updated) {
      res.status(404).json({ success: false, message: 'Student not found' })
      return
    }

    res.json({ success: true, message: 'Student updated successfully' })
  } catch (err) {
    console.error('updateStudent error:', err)
    res.status(500).json({ success: false, message: 'Internal server error' })
  }
}

// DELETE /api/student/:id
export async function deleteStudent(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params
    const deleted = await Student.findByIdAndDelete(id)

    if (!deleted) {
      res.status(404).json({ success: false, message: 'Student not found' })
      return
    }

    res.json({ success: true, message: 'Student deleted successfully' })
  } catch (err) {
    console.error('deleteStudent error:', err)
    res.status(500).json({ success: false, message: 'Internal server error' })
  }
}
