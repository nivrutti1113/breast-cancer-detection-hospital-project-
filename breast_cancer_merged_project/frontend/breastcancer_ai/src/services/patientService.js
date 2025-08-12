import { supabase } from '../lib/supabase'

export const patientService = {
  // Get all patients with optional filtering
  async getPatients(filters = {}) {
    try {
      let query = supabase
        .from('patients')
        .select(`
          *,
          created_by_profile:created_by(full_name, role),
          latest_analysis:ai_analysis_results(
            id,
            status,
            prediction_result,
            confidence_score,
            risk_assessment,
            completed_at
          )
        `)
        .order('created_at', { ascending: false })

      // Apply filters
      if (filters.search) {
        query = query.or(
          `full_name.ilike.%${filters.search}%,patient_id.ilike.%${filters.search}%,mrn.ilike.%${filters.search}%`
        )
      }

      if (filters.riskLevel) {
        query = query.eq('latest_analysis.risk_assessment', filters.riskLevel)
      }

      if (filters.dateFrom) {
        query = query.gte('created_at', filters.dateFrom)
      }

      if (filters.dateTo) {
        query = query.lte('created_at', filters.dateTo)
      }

      const { data, error } = await query

      if (error) throw error

      // Transform data to match existing UI format
      return data?.map(patient => ({
        id: patient.id,
        patientId: patient.patient_id,
        name: patient.full_name,
        age: patient.age,
        mrn: patient.mrn,
        lastScanDate: patient.created_at?.split('T')[0],
        riskLevel: patient.latest_analysis?.[0]?.risk_assessment || 'unknown',
        recentResult: patient.latest_analysis?.[0]?.prediction_result || 'pending',
        confidence: patient.latest_analysis?.[0]?.confidence_score || null,
        phone: patient.phone,
        email: patient.email,
        gender: patient.gender,
        dateOfBirth: patient.date_of_birth,
        medicalHistory: patient.medical_history,
        emergencyContact: patient.emergency_contact,
        address: patient.address,
        createdBy: patient.created_by_profile?.full_name
      })) || []
    } catch (error) {
      console.error('Get patients error:', error)
      throw error
    }
  },

  // Get single patient by ID
  async getPatientById(patientId) {
    try {
      const { data, error } = await supabase
        .from('patients')
        .select(`
          *,
          created_by_profile:created_by(full_name, role, email),
          medical_images(*),
          ai_analysis_results(
            *,
            analyzed_by_profile:analyzed_by(full_name, role)
          ),
          medical_reports(*),
          appointments(*)
        `)
        .eq('id', patientId)
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Get patient by ID error:', error)
      throw error
    }
  },

  // Create new patient
  async createPatient(patientData) {
    try {
      // Get current user for created_by
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not authenticated')

      const { data, error } = await supabase
        .from('patients')
        .insert({
          patient_id: patientData.patientId || `P-${Date.now()}`,
          mrn: patientData.mrn || `MRN-${Date.now()}`,
          full_name: patientData.fullName,
          date_of_birth: patientData.dateOfBirth,
          age: patientData.age,
          gender: patientData.gender || 'female',
          phone: patientData.phone,
          email: patientData.email,
          address: patientData.address,
          emergency_contact: patientData.emergencyContact,
          medical_history: patientData.medicalHistory,
          created_by: user.id
        })
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Create patient error:', error)
      throw error
    }
  },

  // Update patient
  async updatePatient(patientId, updateData) {
    try {
      const { data, error } = await supabase
        .from('patients')
        .update(updateData)
        .eq('id', patientId)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Update patient error:', error)
      throw error
    }
  },

  // Delete patient
  async deletePatient(patientId) {
    try {
      const { error } = await supabase
        .from('patients')
        .delete()
        .eq('id', patientId)

      if (error) throw error
      return true
    } catch (error) {
      console.error('Delete patient error:', error)
      throw error
    }
  },

  // Get patient statistics
  async getPatientStats() {
    try {
      // Total patients
      const { count: totalPatients, error: totalError } = await supabase
        .from('patients')
        .select('*', { count: 'exact', head: true })

      if (totalError) throw totalError

      // High risk patients
      const { count: highRiskCount, error: highRiskError } = await supabase
        .from('ai_analysis_results')
        .select('*', { count: 'exact', head: true })
        .eq('risk_assessment', 'high')

      if (highRiskError) throw highRiskError

      // Pending analyses
      const { count: pendingCount, error: pendingError } = await supabase
        .from('ai_analysis_results')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending')

      if (pendingError) throw pendingError

      // New patients this month
      const startOfMonth = new Date()
      startOfMonth.setDate(1)
      startOfMonth.setHours(0, 0, 0, 0)

      const { count: newThisMonth, error: newError } = await supabase
        .from('patients')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', startOfMonth.toISOString())

      if (newError) throw newError

      return {
        totalPatients: totalPatients || 0,
        highRiskPatients: highRiskCount || 0,
        pendingReviews: pendingCount || 0,
        newThisMonth: newThisMonth || 0
      }
    } catch (error) {
      console.error('Get patient stats error:', error)
      return {
        totalPatients: 0,
        highRiskPatients: 0,
        pendingReviews: 0,
        newThisMonth: 0
      }
    }
  }
}