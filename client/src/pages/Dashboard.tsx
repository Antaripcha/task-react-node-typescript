import { Shield, LogOut, Lock } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuthStore, clearAuth } from '../hooks/useAuthStore'
import StudentList from '../components/StudentList'

export default function Dashboard() {
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const handleLogout = () => {
    clearAuth()
    toast.success('Logged out successfully')
    navigate('/login')
  }

  return (
    <div style={{ minHeight: '100vh', padding: '0 0 40px' }}>
      {/* Top nav */}
      <nav style={{
        borderBottom: '1px solid var(--border-subtle)',
        background: 'rgba(10,10,15,0.8)',
        backdropFilter: 'blur(20px)',
        position: 'sticky',
        top: 0,
        zIndex: 40,
        padding: '0 24px',
      }}>
        <div style={{
          maxWidth: 1280,
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 60,
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 8,
              background: 'linear-gradient(135deg, #7c3aed, #5b21b6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(124,58,237,0.3)',
            }}>
              <Shield size={18} color="white" />
            </div>
            <div>
              <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
                Student Portal
              </span>
              <span style={{ marginLeft: 10, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)' }}>
                ENCRYPTED
              </span>
            </div>
            <div className="badge badge-cyan" style={{ marginLeft: 8 }}>
              <Lock size={9} /> 2-Layer AES
            </div>
          </div>

          {/* Right */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {user && (
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-muted)' }}>
                {user.email}
              </span>
            )}
            <button
              onClick={handleLogout}
              className="btn-ghost"
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <LogOut size={13} /> Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main style={{ maxWidth: 1280, margin: '0 auto', padding: '28px 24px' }}>
        {/* Page title */}
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: 'var(--text-primary)' }}>
            Student Records
          </h1>
          <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 12 }}>
            Manage encrypted student data · All operations use AES-256 dual-layer encryption
          </p>
        </div>

        <StudentList />
      </main>
    </div>
  )
}
