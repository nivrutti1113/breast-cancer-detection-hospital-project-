import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { authService } from '../services/authService'

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        if (session?.user) {
          setUser(session.user)
          fetchUserProfile(session.user.id)
        }
        setLoading(false)
      })
      .catch((err) => {
        console.error('Get session error:', err)
        setError('Failed to get session')
        setLoading(false)
      })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (session?.user) {
          setUser(session.user)
          fetchUserProfile(session.user.id)
        } else {
          setUser(null)
          setUserProfile(null)
          // Clear localStorage on signout
          localStorage.removeItem('isAuthenticated')
          localStorage.removeItem('userEmail')
        }
        setLoading(false)
        setError(null)
      }
    )

    return () => subscription?.unsubscribe()
  }, [])

  const fetchUserProfile = (userId) => {
    authService.getUserProfile(userId)
      .then(profile => {
        setUserProfile(profile)
      })
      .catch(err => {
        console.error('Fetch profile error:', err)
        // Don't set error here as profile might not exist yet for new users
      })
  }

  const signIn = async (email, password) => {
    try {
      setError(null)
      setLoading(true)
      
      const result = await authService.signIn(email, password)
      
      // Set localStorage for compatibility with existing code
      localStorage.setItem('isAuthenticated', 'true')
      localStorage.setItem('userEmail', email)
      
      return result
    } catch (error) {
      let errorMessage = 'Authentication failed'
      
      if (error?.message?.includes('Invalid login credentials')) {
        errorMessage = 'Invalid email or password. Please check your credentials and try again.'
      } else if (error?.message?.includes('Email not confirmed')) {
        errorMessage = 'Please check your email and confirm your account before signing in.'
      } else if (error?.message?.includes('Failed to fetch') || error?.name === 'AuthRetryableFetchError') {
        errorMessage = 'Cannot connect to authentication service. Your Supabase project may be paused or inactive. Please check your Supabase dashboard and resume your project if needed.'
      }
      
      setError(errorMessage)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const signUp = async (email, password, userData = {}) => {
    try {
      setError(null)
      setLoading(true)
      
      const result = await authService.signUp(email, password, userData)
      
      if (result.needsConfirmation) {
        setError('Please check your email and click the confirmation link to complete your account setup.')
      }
      
      return result
    } catch (error) {
      let errorMessage = 'Sign up failed'
      
      if (error?.message?.includes('User already registered')) {
        errorMessage = 'An account with this email already exists. Please sign in instead.'
      } else if (error?.message?.includes('Password should be at least')) {
        errorMessage = 'Password must be at least 6 characters long.'
      } else if (error?.message?.includes('signup is disabled')) {
        errorMessage = 'New account registration is currently disabled. Please contact your administrator.'
      } else if (error?.message?.includes('Failed to fetch') || error?.name === 'AuthRetryableFetchError') {
        errorMessage = 'Cannot connect to authentication service. Your Supabase project may be paused or inactive. Please check your Supabase dashboard and resume your project if needed.'
      }
      
      setError(errorMessage)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const signOut = async () => {
    try {
      setError(null)
      await authService.signOut()
    } catch (error) {
      setError('Sign out failed. Please try again.')
      throw error
    }
  }

  const updateProfile = async (profileData) => {
    try {
      setError(null)
      if (!user) throw new Error('No user logged in')
      
      const updatedProfile = await authService.updateUserProfile(user.id, profileData)
      setUserProfile(updatedProfile)
      return updatedProfile
    } catch (error) {
      setError('Failed to update profile. Please try again.')
      throw error
    }
  }

  const resetPassword = async (email) => {
    try {
      setError(null)
      await authService.resetPassword(email)
      return true
    } catch (error) {
      setError('Failed to send password reset email. Please check the email address and try again.')
      throw error
    }
  }

  const clearError = () => {
    setError(null)
  }

  // Check if user has specific role
  const hasRole = (requiredRole) => {
    if (!userProfile) return false
    
    if (requiredRole === 'admin') {
      return userProfile.role === 'admin'
    } else if (requiredRole === 'healthcare') {
      return ['radiologist', 'doctor', 'admin'].includes(userProfile.role)
    }
    
    return userProfile.role === requiredRole
  }

  // Check if user is active
  const isActiveUser = () => {
    return userProfile?.is_active === true
  }

  const value = {
    user,
    userProfile,
    loading,
    error,
    signIn,
    signUp,
    signOut,
    updateProfile,
    resetPassword,
    clearError,
    hasRole,
    isActiveUser,
    // Legacy compatibility
    isAuthenticated: !!user,
    userData: userProfile ? {
      name: userProfile.full_name,
      email: userProfile.email,
      role: userProfile.role,
      credentials: userProfile.credentials
    } : null
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}