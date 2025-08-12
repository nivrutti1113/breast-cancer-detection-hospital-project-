import { supabase } from '../lib/supabase'

export const imageService = {
  // Upload medical image file
  async uploadMedicalImage(file, patientId, metadata = {}) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not authenticated')

      // Generate unique filename
      const fileExt = file.name.split('.').pop()
      const fileName = `${patientId}/${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`

      // Upload file to storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('medical-images')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (uploadError) throw uploadError

      // Save image metadata to database
      const { data: imageRecord, error: dbError } = await supabase
        .from('medical_images')
        .insert({
          patient_id: patientId,
          uploaded_by: user.id,
          image_type: metadata.imageType || 'mammogram',
          storage_path: uploadData.path,
          file_name: file.name,
          file_size: file.size,
          mime_type: file.type,
          acquisition_date: metadata.acquisitionDate || new Date().toISOString().split('T')[0],
          machine_info: metadata.machineInfo,
          dicom_metadata: metadata.dicomMetadata
        })
        .select()
        .single()

      if (dbError) throw dbError

      return {
        id: imageRecord.id,
        storagePath: uploadData.path,
        publicUrl: this.getImageUrl(uploadData.path),
        metadata: imageRecord
      }
    } catch (error) {
      console.error('Upload medical image error:', error)
      throw error
    }
  },

  // Get image URL
  getImageUrl(storagePath) {
    try {
      const { data } = supabase.storage
        .from('medical-images')
        .getPublicUrl(storagePath)

      return data?.publicUrl || null
    } catch (error) {
      console.error('Get image URL error:', error)
      return null
    }
  },

  // Download image file
  async downloadImage(storagePath) {
    try {
      const { data, error } = await supabase.storage
        .from('medical-images')
        .download(storagePath)

      if (error) throw error
      return data
    } catch (error) {
      console.error('Download image error:', error)
      throw error
    }
  },

  // Get images for a patient
  async getPatientImages(patientId) {
    try {
      const { data, error } = await supabase
        .from('medical_images')
        .select(`
          *,
          uploaded_by_profile:uploaded_by(full_name, role),
          ai_analysis_results(*)
        `)
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false })

      if (error) throw error

      return data?.map(image => ({
        ...image,
        publicUrl: this.getImageUrl(image.storage_path),
        uploadedBy: image.uploaded_by_profile?.full_name,
        hasAnalysis: image.ai_analysis_results?.length > 0
      })) || []
    } catch (error) {
      console.error('Get patient images error:', error)
      throw error
    }
  },

  // Delete image
  async deleteImage(imageId) {
    try {
      // Get image info first
      const { data: imageInfo, error: infoError } = await supabase
        .from('medical_images')
        .select('storage_path')
        .eq('id', imageId)
        .single()

      if (infoError) throw infoError

      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('medical-images')
        .remove([imageInfo.storage_path])

      if (storageError) throw storageError

      // Delete from database
      const { error: dbError } = await supabase
        .from('medical_images')
        .delete()
        .eq('id', imageId)

      if (dbError) throw dbError

      return true
    } catch (error) {
      console.error('Delete image error:', error)
      throw error
    }
  },

  // Update image metadata
  async updateImageMetadata(imageId, metadata) {
    try {
      const { data, error } = await supabase
        .from('medical_images')
        .update(metadata)
        .eq('id', imageId)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Update image metadata error:', error)
      throw error
    }
  }
}