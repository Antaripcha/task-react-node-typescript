import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { AlertCircle, User, Mail, Phone, Calendar, MapPin, BookOpen, Lock, X } from 'lucide-react'
import type { StudentFormData, Student } from '../types'

interface Props {
  onSubmit: (data: StudentFormData) => Promise<void>
  onCancel: () => void
  loading: boolean
  defaultValues?: Partial<Student>
  isEdit?: boolean
}

const COURSES = [
  'Computer Science',
  'Information Technology',
  'Data Science',
  'Artificial Intelligence',
  'Cybersecurity',
  'Software Engineering',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Business Administration',
]

const FIELD_CONFIG = [
  { name: 'fullName', label: 'Full Name', icon: User, type: 'text', placeholder: 'John Doe', col: 2 },
  { name: 'email', label: 'Email Address', icon: Mail, type: 'email', placeholder: 'john@example.com', col: 1 },
  { name: 'phone', label: 'Phone Number', icon: Phone, type: 'tel', placeholder: '+91 9876543210', col: 1 },
  { name: 'dob', label: 'Date of Birth', icon: Calendar, type: 'date', placeholder: '', col: 1 },
  { name: 'address', label: 'Address', icon: MapPin, type: 'text', placeholder: '123 Main St, City', col: 1 },
] as const

export default function StudentForm({ onSubmit, onCancel, loading, defaultValues, isEdit }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StudentFormData>()

  useEffect(() => {
    if (defaultValues) {
      reset({
        fullName: defaultValues.fullName || '',
        email: defaultValues.email || '',
        phone: defaultValues.phone || '',
        dob: defaultValues.dob || '',
        gender: defaultValues.gender || 'male',
        address: defaultValues.address || '',
        course: defaultValues.course || '',
        password: '',
      })
    }
  }, [defaultValues, reset])

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div
        className="glass-card animate-fade-up rounded-2xl w-full max-w-2xl mx-4"
        style={{ maxHeight: '90vh', overflowY: 'auto', padding: '28px 32px' }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>
              {isEdit ? 'Edit Student' : 'Register Student'}
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              {isEdit ? 'Update encrypted student record' : 'Create new encrypted student record'}
            </p>
          </div>
          <button
            onClick={onCancel}
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 8,
              width: 34,
              height: 34,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              flexShrink: 0,
            }}
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {/* Full Name - full width */}
            <div style={{ gridColumn: '1 / -1' }}>
              <FieldLabel icon={<User size={12} />} label="Full Name" />
              <input
                type="text"
                className={`input-field ${errors.fullName ? 'error' : ''}`}
                placeholder="John Doe"
                {...register('fullName', { required: 'Full name is required', minLength: { value: 2, message: 'Min 2 characters' } })}
              />
              {errors.fullName && <ErrMsg msg={errors.fullName.message} />}
            </div>

            {/* Email */}
            <div>
              <FieldLabel icon={<Mail size={12} />} label="Email Address" />
              <input
                type="email"
                className={`input-field ${errors.email ? 'error' : ''}`}
                placeholder="john@example.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' },
                })}
              />
              {errors.email && <ErrMsg msg={errors.email.message} />}
            </div>

            {/* Phone */}
            <div>
              <FieldLabel icon={<Phone size={12} />} label="Phone Number" />
              <input
                type="tel"
                className={`input-field ${errors.phone ? 'error' : ''}`}
                placeholder="+91 9876543210"
                {...register('phone', {
                  required: 'Phone is required',
                  pattern: { value: /^[+\d\s()-]{7,20}$/, message: 'Invalid phone number' },
                })}
              />
              {errors.phone && <ErrMsg msg={errors.phone.message} />}
            </div>

            {/* DOB */}
            <div>
              <FieldLabel icon={<Calendar size={12} />} label="Date of Birth" />
              <input
                type="date"
                className={`input-field ${errors.dob ? 'error' : ''}`}
                {...register('dob', { required: 'Date of birth is required' })}
              />
              {errors.dob && <ErrMsg msg={errors.dob.message} />}
            </div>

            {/* Gender */}
            <div>
              <FieldLabel icon={<User size={12} />} label="Gender" />
              <select
                className={`input-field ${errors.gender ? 'error' : ''}`}
                {...register('gender', { required: 'Gender is required' })}
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer-not-to-say">Prefer not to say</option>
              </select>
              {errors.gender && <ErrMsg msg={errors.gender.message} />}
            </div>

            {/* Address - full width */}
            <div style={{ gridColumn: '1 / -1' }}>
              <FieldLabel icon={<MapPin size={12} />} label="Address" />
              <input
                type="text"
                className={`input-field ${errors.address ? 'error' : ''}`}
                placeholder="123 Main Street, City, State, PIN"
                {...register('address', { required: 'Address is required' })}
              />
              {errors.address && <ErrMsg msg={errors.address.message} />}
            </div>

            {/* Course */}
            <div>
              <FieldLabel icon={<BookOpen size={12} />} label="Course Enrolled" />
              <select
                className={`input-field ${errors.course ? 'error' : ''}`}
                {...register('course', { required: 'Course is required' })}
              >
                <option value="">Select course</option>
                {COURSES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {errors.course && <ErrMsg msg={errors.course.message} />}
            </div>

            {/* Password */}
            <div>
              <FieldLabel icon={<Lock size={12} />} label={isEdit ? 'New Password (optional)' : 'Password'} />
              <input
                type="password"
                className={`input-field ${errors.password ? 'error' : ''}`}
                placeholder={isEdit ? 'Leave blank to keep current' : 'Min 8 characters'}
                {...register('password', isEdit ? {} : {
                  required: 'Password is required',
                  minLength: { value: 8, message: 'Min 8 characters' },
                })}
              />
              {errors.password && <ErrMsg msg={errors.password.message} />}
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
            <button
              type="button"
              onClick={onCancel}
              style={{
                flex: 1,
                padding: '11px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 8,
                color: 'var(--text-secondary)',
                fontFamily: 'var(--font-display)',
                fontWeight: 600,
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ flex: 2, padding: '11px' }}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <span className="spinner" style={{ width: 16, height: 16 }} />
                  {isEdit ? 'Updating...' : 'Registering...'}
                </span>
              ) : (
                isEdit ? '✓ Update Student' : '+ Register Student'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function FieldLabel({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <label style={{
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      fontSize: 11,
      fontWeight: 600,
      color: 'var(--text-secondary)',
      fontFamily: 'var(--font-mono)',
      marginBottom: 6,
      letterSpacing: '0.06em',
      textTransform: 'uppercase',
    }}>
      {icon} {label}
    </label>
  )
}

function ErrMsg({ msg }: { msg?: string }) {
  return (
    <p className="error-text">
      <AlertCircle size={11} /> {msg}
    </p>
  )
}
