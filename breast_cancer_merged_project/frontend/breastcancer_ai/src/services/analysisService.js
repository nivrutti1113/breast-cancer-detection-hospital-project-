import { supabase } from '../lib/supabase'

export const analysisService = {
  // Create new AI analysis
  async createAnalysis(analysisData) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not authenticated')

      const { data, error } = await supabase
        .from('ai_analysis_results')
        .insert({
          patient_id: analysisData.patientId,
          image_id: analysisData.imageId,
          analyzed_by: user.id,
          status: 'pending',
          ai_model_version: analysisData.aiModelVersion || 'ResNet-v2.1'
        })
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Create analysis error:', error)
      throw error
    }
  },

  // Update analysis with results
  async updateAnalysisResults(analysisId, results) {
    try {
      const { data, error } = await supabase
        .from('ai_analysis_results')
        .update({
          status: 'completed',
          prediction_result: results.predictionResult,
          confidence_score: results.confidenceScore,
          risk_assessment: results.riskAssessment,
          processing_time_ms: results.processingTime,
          detailed_results: results.detailedResults,
          grad_cam_data: results.gradCamData,
          completed_at: new Date().toISOString()
        })
        .eq('id', analysisId)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Update analysis results error:', error)
      throw error
    }
  },

  // Get analysis by ID
  async getAnalysisById(analysisId) {
    try {
      const { data, error } = await supabase
        .from('ai_analysis_results')
        .select(`
          *,
          patient:patients(*),
          image:medical_images(*),
          analyzed_by_profile:analyzed_by(full_name, role, email)
        `)
        .eq('id', analysisId)
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Get analysis by ID error:', error)
      throw error
    }
  },

  // Get analyses for a patient
  async getPatientAnalyses(patientId) {
    try {
      const { data, error } = await supabase
        .from('ai_analysis_results')
        .select(`
          *,
          image:medical_images(file_name, storage_path, acquisition_date),
          analyzed_by_profile:analyzed_by(full_name, role)
        `)
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Get patient analyses error:', error)
      throw error
    }
  },

  // Get all analyses with filtering
  async getAnalyses(filters = {}) {
    try {
      let query = supabase
        .from('ai_analysis_results')
        .select(`
          *,
          patient:patients(patient_id, full_name, age),
          image:medical_images(file_name, acquisition_date),
          analyzed_by_profile:analyzed_by(full_name, role)
        `)
        .order('created_at', { ascending: false })

      // Apply filters
      if (filters.status) {
        query = query.eq('status', filters.status)
      }

      if (filters.predictionResult) {
        query = query.eq('prediction_result', filters.predictionResult)
      }

      if (filters.riskLevel) {
        query = query.eq('risk_assessment', filters.riskLevel)
      }

      if (filters.dateFrom) {
        query = query.gte('created_at', filters.dateFrom)
      }

      if (filters.dateTo) {
        query = query.lte('created_at', filters.dateTo)
      }

      if (filters.minConfidence) {
        query = query.gte('confidence_score', filters.minConfidence)
      }

      if (filters.maxConfidence) {
        query = query.lte('confidence_score', filters.maxConfidence)
      }

      const { data, error } = await query

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Get analyses error:', error)
      throw error
    }
  },

  // Mock AI processing function (replace with actual AI service integration)
  async processImageWithAI(imageId, patientData) {
    try {
      // Simulate AI processing time
      await new Promise(resolve => setTimeout(resolve, 3000))

      // Mock AI results based on patient age and random factors
      const age = patientData?.age || 50
      const random = Math.random()

      let predictionResult, confidenceScore, riskAssessment

      // Mock logic for different results
      if (age > 60 && random > 0.7) {
        predictionResult = 'malignant'
        confidenceScore = Math.floor(85 + random * 10)
        riskAssessment = 'high'
      } else if (age > 50 && random > 0.5) {
        predictionResult = 'benign'
        confidenceScore = Math.floor(80 + random * 15)
        riskAssessment = 'moderate'
      } else {
        predictionResult = 'normal'
        confidenceScore = Math.floor(90 + random * 8)
        riskAssessment = 'low'
      }

      const mockResults = {
        predictionResult,
        confidenceScore,
        riskAssessment,
        processingTime: 2500 + Math.floor(random * 2000),
        detailedResults: {
          findings: [
            'Breast density: ACR C (heterogeneously dense)',
            'No suspicious calcifications detected',
            'Normal lymph node appearance'
          ],
          measurements: {
            breastDensity: 'C',
            suspiciousAreas: predictionResult === 'malignant' ? 1 : 0
          }
        },
        gradCamData: {
          heatmapUrl: 'mock-gradcam-visualization',
          highlightedRegions: [
            { x: 120, y: 80, width: 40, height: 30, intensity: 0.8 }
          ]
        }
      }

      return mockResults
    } catch (error) {
      console.error('AI processing error:', error)
      throw error
    }
  },

  // Delete analysis
  async deleteAnalysis(analysisId) {
    try {
      const { error } = await supabase
        .from('ai_analysis_results')
        .delete()
        .eq('id', analysisId)

      if (error) throw error
      return true
    } catch (error) {
      console.error('Delete analysis error:', error)
      throw error
    }
  },

  // Get analysis statistics
  async getAnalysisStats() {
    try {
      // Total analyses
      const { count: totalAnalyses, error: totalError } = await supabase
        .from('ai_analysis_results')
        .select('*', { count: 'exact', head: true })

      if (totalError) throw totalError

      // Completed analyses
      const { count: completedCount, error: completedError } = await supabase
        .from('ai_analysis_results')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'completed')

      if (completedError) throw completedError

      // High-risk findings
      const { count: highRiskCount, error: highRiskError } = await supabase
        .from('ai_analysis_results')
        .select('*', { count: 'exact', head: true })
        .eq('risk_assessment', 'high')

      if (highRiskError) throw highRiskError

      // Average confidence
      const { data: avgData, error: avgError } = await supabase
        .from('ai_analysis_results')
        .select('confidence_score')
        .not('confidence_score', 'is', null)

      if (avgError) throw avgError

      const averageConfidence = avgData?.length > 0 
        ? avgData.reduce((sum, item) => sum + item.confidence_score, 0) / avgData.length
        : 0

      return {
        totalAnalyses: totalAnalyses || 0,
        completedAnalyses: completedCount || 0,
        highRiskFindings: highRiskCount || 0,
        averageConfidence: Math.round(averageConfidence)
      }
    } catch (error) {
      console.error('Get analysis stats error:', error)
      return {
        totalAnalyses: 0,
        completedAnalyses: 0,
        highRiskFindings: 0,
        averageConfidence: 0
      }
    }
  }
}