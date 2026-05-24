import { useRouter } from 'next/navigation'
import { useMutation } from '@tanstack/react-query'
import { signInWithPopup } from 'firebase/auth'
import toast from 'react-hot-toast'
import api from '@/lib/api'
import { auth, googleProvider } from '@/lib/firebase'
import { useAuthStore } from '@/store/authStore'
import { User, AuthTokens } from '@/types'

interface LoginData {
  email: string
  password: string
}

interface RegisterData {
  email: string
  first_name: string
  last_name: string
  password: string
  password_confirm: string
  phone?: string
}

interface AuthResponse {
  user: User
  tokens: AuthTokens
}

export function useAuth() {
  const router = useRouter()
  const { setUser, setTokens, logout: storeLogout, isAuthenticated, isAdmin, isVendor } = useAuthStore()

  const handleAuthSuccess = (data: AuthResponse) => {
    setUser(data.user)
    setTokens(data.tokens)
    localStorage.setItem('auth_tokens', JSON.stringify(data.tokens))
  }

  const loginMutation = useMutation({
    mutationFn: (data: LoginData) => api.post<AuthResponse>('/auth/login/', data).then(r => r.data),
    onSuccess: (data) => {
      handleAuthSuccess(data)
      toast.success('Welcome back!')
      router.push('/dashboard')
    },
    onError: () => {
      toast.error('Invalid email or password')
    },
  })

  const registerMutation = useMutation({
    mutationFn: (data: RegisterData) => api.post<AuthResponse>('/auth/register/', data).then(r => r.data),
    onSuccess: (data) => {
      handleAuthSuccess(data)
      toast.success('Account created successfully!')
      router.push('/dashboard')
    },
    onError: () => {
      toast.error('Registration failed. Please try again.')
    },
  })

  const googleLoginMutation = useMutation({
    mutationFn: async () => {
      const result = await signInWithPopup(auth, googleProvider)
      const idToken = await result.user.getIdToken()
      return api.post<AuthResponse>('/auth/firebase-login/', { id_token: idToken }).then(r => r.data)
    },
    onSuccess: (data) => {
      handleAuthSuccess(data)
      toast.success('Welcome!')
      router.push('/dashboard')
    },
    onError: () => {
      toast.error('Google login failed. Please try again.')
    },
  })

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const tokens = localStorage.getItem('auth_tokens')
      if (tokens) {
        const { refresh } = JSON.parse(tokens)
        await api.post('/auth/logout/', { refresh }).catch(() => {})
      }
    },
    onSettled: () => {
      storeLogout()
      router.push('/login')
      toast.success('Logged out successfully')
    },
  })

  return {
    loginMutation,
    registerMutation,
    googleLoginMutation,
    logoutMutation,
    isAuthenticated,
    isAdmin,
    isVendor,
  }
}
