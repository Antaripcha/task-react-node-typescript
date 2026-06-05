export interface Student {
  _id: string
  fullName: string
  email: string
  phone: string
  dob: string
  gender: 'male' | 'female' | 'other' | 'prefer-not-to-say'
  address: string
  course: string
  createdAt: string
  updatedAt: string
}

export interface StudentFormData {
  fullName: string
  email: string
  phone: string
  dob: string
  gender: Student['gender']
  address: string
  course: string
  password: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export interface AuthResponse {
  token: string
  user: {
    id: string
    email: string
    name: string
  }
}
