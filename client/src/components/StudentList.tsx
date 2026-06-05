import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import {
  Users, Plus, Search, Trash2, Edit2, RefreshCw,
  Shield, ChevronLeft, ChevronRight, GraduationCap, Lock
} from 'lucide-react'
import api from '../utils/api'
import { encryptStudentPayload, decryptStudentPayload } from '../utils/crypto'
import StudentForm from './StudentForm'
import type { Student, StudentFormData, ApiResponse } from '../types'

export default function StudentList() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [formLoading, setFormLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editTarget, setEditTarget] = useState<Student | null>(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const PER_PAGE = 8

  const fetchStudents = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get<ApiResponse<Student[]>>('/students')
      // Decrypt each student's sensitive fields (backend already did L2 decrypt)
      const decrypted = res.data.data.map((s) => decryptStudentPayload(s as unknown as Record<string, unknown>) as unknown as Student)
      setStudents(decrypted)
    } catch {
      toast.error('Failed to fetch students')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchStudents()
  }, [fetchStudents])

  const handleCreate = async (data: StudentFormData) => {
    setFormLoading(true)
    try {
      const encrypted = encryptStudentPayload(data as unknown as Record<string, unknown>)
      await api.post('/register', encrypted)
      toast.success('Student registered successfully')
      setShowForm(false)
      await fetchStudents()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Registration failed'
      toast.error(msg)
    } finally {
      setFormLoading(false)
    }
  }

  const handleUpdate = async (data: StudentFormData) => {
    if (!editTarget) return
    setFormLoading(true)
    try {
      const payload = { ...data }
      if (!payload.password) delete (payload as Partial<StudentFormData>).password
      const encrypted = encryptStudentPayload(payload as unknown as Record<string, unknown>)
      await api.put(`/student/${editTarget._id}`, encrypted)
      toast.success('Student updated successfully')
      setEditTarget(null)
      await fetchStudents()
    } catch {
      toast.error('Update failed')
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/student/${id}`)
      toast.success('Student deleted')
      setDeleteId(null)
      await fetchStudents()
    } catch {
      toast.error('Delete failed')
    }
  }

  const filtered = students.filter(
    (s) =>
      s.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      s.email?.toLowerCase().includes(search.toLowerCase()) ||
      s.course?.toLowerCase().includes(search.toLowerCase())
  )

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  return (
    <div>
      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        <StatCard icon={<Users size={18} />} label="Total Students" value={students.length} color="var(--accent-violet)" />
        <StatCard icon={<GraduationCap size={18} />} label="Courses" value={new Set(students.map((s) => s.course)).size} color="var(--accent-cyan)" />
        <StatCard icon={<Shield size={18} />} label="Encrypted" value={students.length} color="var(--accent-emerald)" />
      </div>

      {/* Toolbar */}
      <div
        className="glass-card rounded-xl"
        style={{ padding: '16px 20px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}
      >
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="input-field"
            placeholder="Search by name, email, course..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            style={{ paddingLeft: 36, paddingTop: 8, paddingBottom: 8 }}
          />
        </div>
        <button className="btn-ghost" onClick={() => void fetchStudents()} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <RefreshCw size={13} /> Refresh
        </button>
        <button className="btn-primary" onClick={() => setShowForm(true)} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Plus size={14} /> Add Student
        </button>
      </div>

      {/* Table */}
      <div className="glass-card rounded-xl" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, color: 'var(--text-muted)' }}>
            <span className="spinner" /> Loading encrypted records...
          </div>
        ) : paginated.length === 0 ? (
          <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 13 }}>
            {search ? 'No students match your search' : 'No students yet. Add one above.'}
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Course</th>
                  <th>Gender</th>
                  <th>DOB</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((s, idx) => (
                  <tr key={s._id} className="animate-fade-in" style={{ animationDelay: `${idx * 0.04}s` }}>
                    <td style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                      {(page - 1) * PER_PAGE + idx + 1}
                    </td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{s.fullName}</td>
                    <td>{s.email}</td>
                    <td>{s.phone}</td>
                    <td>
                      <span className="badge badge-violet" style={{ fontSize: 10 }}>{s.course}</span>
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>{s.gender}</td>
                    <td>{s.dob ? new Date(s.dob).toLocaleDateString('en-IN') : '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                        <button className="btn-ghost" onClick={() => setEditTarget(s)} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Edit2 size={11} /> Edit
                        </button>
                        <button className="btn-danger" onClick={() => setDeleteId(s._id)} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Trash2 size={11} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{
            padding: '12px 20px',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>
              Page {page} of {totalPages} · {filtered.length} records
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn-ghost" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} style={{ display: 'flex', alignItems: 'center' }}>
                <ChevronLeft size={14} />
              </button>
              <button className="btn-ghost" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} style={{ display: 'flex', alignItems: 'center' }}>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Encryption notice */}
      <div style={{
        marginTop: 16,
        padding: '10px 16px',
        background: 'rgba(16,185,129,0.06)',
        border: '1px solid rgba(16,185,129,0.15)',
        borderRadius: 10,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        fontFamily: 'var(--font-mono)',
        fontSize: 11,
        color: 'var(--accent-emerald)',
      }}>
        <Lock size={12} />
        All sensitive fields (name, email, phone, address) are AES-256 encrypted at 2 levels. Data shown here is post-decryption.
      </div>

      {/* Forms & Modals */}
      {showForm && (
        <StudentForm
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
          loading={formLoading}
        />
      )}

      {editTarget && (
        <StudentForm
          onSubmit={handleUpdate}
          onCancel={() => setEditTarget(null)}
          loading={formLoading}
          defaultValues={editTarget}
          isEdit
        />
      )}

      {/* Delete confirm modal */}
      {deleteId && (
        <div className="modal-backdrop">
          <div className="glass-card rounded-2xl animate-fade-up" style={{ padding: 32, maxWidth: 380, width: '100%', margin: '0 16px' }}>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{
                width: 56, height: 56, borderRadius: 16,
                background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.25)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 16px',
              }}>
                <Trash2 size={24} color="var(--accent-rose)" />
              </div>
              <h3 style={{ margin: '0 0 8px', fontSize: 18, color: 'var(--text-primary)' }}>Confirm Delete</h3>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                This action is permanent and cannot be undone.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => setDeleteId(null)} style={{
                flex: 1, padding: '10px', background: 'rgba(255,255,255,0.04)',
                border: '1px solid var(--border-subtle)', borderRadius: 8,
                color: 'var(--text-secondary)', fontFamily: 'var(--font-display)', fontWeight: 600,
                fontSize: 14, cursor: 'pointer',
              }}>Cancel</button>
              <button className="btn-danger" onClick={() => void handleDelete(deleteId)} style={{ flex: 1, padding: '10px', fontSize: 14, borderRadius: 8 }}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  return (
    <div className="glass-card rounded-xl" style={{ padding: '16px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <div style={{
          width: 34, height: 34, borderRadius: 8,
          background: `${color}18`, border: `1px solid ${color}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', color,
        }}>
          {icon}
        </div>
        <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          {label}
        </span>
      </div>
      <p style={{ margin: 0, fontSize: 28, fontWeight: 700, color: 'var(--text-primary)' }}>{value}</p>
    </div>
  )
}
