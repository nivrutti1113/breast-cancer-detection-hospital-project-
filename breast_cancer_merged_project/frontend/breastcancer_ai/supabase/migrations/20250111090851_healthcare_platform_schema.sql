-- Location: supabase/migrations/20250111090851_healthcare_platform_schema.sql
-- Schema Analysis: Fresh project for breast cancer AI platform
-- Integration Type: Complete healthcare schema with auth + file storage
-- Dependencies: New complete schema

-- 1. Types and Extensions
CREATE TYPE public.user_role AS ENUM ('radiologist', 'doctor', 'admin');
CREATE TYPE public.risk_level AS ENUM ('low', 'moderate', 'high');
CREATE TYPE public.analysis_status AS ENUM ('pending', 'processing', 'completed', 'failed');
CREATE TYPE public.prediction_result AS ENUM ('normal', 'benign', 'malignant');

-- 2. Core user profiles table (intermediary for auth.users)
CREATE TABLE public.user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role public.user_role DEFAULT 'doctor'::public.user_role,
    credentials TEXT,
    department TEXT,
    phone TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. Patients table
CREATE TABLE public.patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id TEXT UNIQUE NOT NULL,
    mrn TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    date_of_birth DATE,
    age INTEGER,
    gender TEXT DEFAULT 'female',
    phone TEXT,
    email TEXT,
    address JSONB,
    emergency_contact JSONB,
    medical_history JSONB,
    created_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 4. Medical images table
CREATE TABLE public.medical_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE,
    uploaded_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    image_type TEXT DEFAULT 'mammogram',
    storage_path TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_size INTEGER,
    mime_type TEXT,
    acquisition_date DATE,
    machine_info JSONB,
    dicom_metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 5. AI analysis results table
CREATE TABLE public.ai_analysis_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE,
    image_id UUID REFERENCES public.medical_images(id) ON DELETE CASCADE,
    analyzed_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    status public.analysis_status DEFAULT 'pending'::public.analysis_status,
    prediction_result public.prediction_result,
    confidence_score INTEGER CHECK (confidence_score >= 0 AND confidence_score <= 100),
    risk_assessment public.risk_level,
    ai_model_version TEXT,
    processing_time_ms INTEGER,
    detailed_results JSONB,
    grad_cam_data JSONB,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMPTZ
);

-- 6. Medical reports table
CREATE TABLE public.medical_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE,
    analysis_id UUID REFERENCES public.ai_analysis_results(id) ON DELETE CASCADE,
    generated_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    report_type TEXT DEFAULT 'diagnostic_report',
    title TEXT NOT NULL,
    content JSONB NOT NULL,
    pdf_storage_path TEXT,
    is_finalized BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 7. Patient appointments table
CREATE TABLE public.appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE,
    scheduled_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    appointment_date TIMESTAMPTZ NOT NULL,
    appointment_type TEXT DEFAULT 'follow_up',
    status TEXT DEFAULT 'scheduled',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 8. Essential Indexes
CREATE INDEX idx_user_profiles_role ON public.user_profiles(role);
CREATE INDEX idx_user_profiles_active ON public.user_profiles(is_active);
CREATE INDEX idx_patients_patient_id ON public.patients(patient_id);
CREATE INDEX idx_patients_mrn ON public.patients(mrn);
CREATE INDEX idx_patients_created_by ON public.patients(created_by);
CREATE INDEX idx_medical_images_patient_id ON public.medical_images(patient_id);
CREATE INDEX idx_medical_images_uploaded_by ON public.medical_images(uploaded_by);
CREATE INDEX idx_ai_analysis_patient_id ON public.ai_analysis_results(patient_id);
CREATE INDEX idx_ai_analysis_image_id ON public.ai_analysis_results(image_id);
CREATE INDEX idx_ai_analysis_status ON public.ai_analysis_results(status);
CREATE INDEX idx_medical_reports_patient_id ON public.medical_reports(patient_id);
CREATE INDEX idx_appointments_patient_id ON public.appointments(patient_id);
CREATE INDEX idx_appointments_date ON public.appointments(appointment_date);

-- 9. Enable RLS
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_analysis_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- 10. RLS Policies - Using Pattern 1 for user_profiles
CREATE POLICY "users_manage_own_user_profiles"
ON public.user_profiles
FOR ALL
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- Pattern 6A: Admin access using auth metadata for sensitive data
CREATE OR REPLACE FUNCTION public.is_admin_from_auth()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT EXISTS (
    SELECT 1 FROM auth.users au
    WHERE au.id = auth.uid() 
    AND (au.raw_user_meta_data->>'role' = 'admin')
)
$$;

-- Patient access - Healthcare professionals can view all patients
CREATE POLICY "healthcare_professionals_view_all_patients"
ON public.patients
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.user_profiles up
        WHERE up.id = auth.uid() 
        AND up.is_active = true
        AND up.role IN ('radiologist', 'doctor', 'admin')
    )
);

-- Patient creation - Only authenticated healthcare professionals
CREATE POLICY "healthcare_professionals_create_patients"
ON public.patients
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.user_profiles up
        WHERE up.id = auth.uid() 
        AND up.is_active = true
        AND up.role IN ('radiologist', 'doctor', 'admin')
    )
    AND created_by = auth.uid()
);

-- Patient updates - Admins and original creator
CREATE POLICY "authorized_users_update_patients"
ON public.patients
FOR UPDATE
TO authenticated
USING (
    public.is_admin_from_auth() 
    OR created_by = auth.uid()
);

-- Medical images - Healthcare professionals can view all
CREATE POLICY "healthcare_professionals_view_images"
ON public.medical_images
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.user_profiles up
        WHERE up.id = auth.uid() 
        AND up.is_active = true
        AND up.role IN ('radiologist', 'doctor', 'admin')
    )
);

-- Medical images - Upload access
CREATE POLICY "healthcare_professionals_upload_images"
ON public.medical_images
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.user_profiles up
        WHERE up.id = auth.uid() 
        AND up.is_active = true
        AND up.role IN ('radiologist', 'doctor', 'admin')
    )
    AND uploaded_by = auth.uid()
);

-- AI analysis results - Pattern 2: Simple access for healthcare professionals
CREATE POLICY "healthcare_professionals_manage_analysis"
ON public.ai_analysis_results
FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.user_profiles up
        WHERE up.id = auth.uid() 
        AND up.is_active = true
        AND up.role IN ('radiologist', 'doctor', 'admin')
    )
);

-- Medical reports - Healthcare professionals access
CREATE POLICY "healthcare_professionals_manage_reports"
ON public.medical_reports
FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.user_profiles up
        WHERE up.id = auth.uid() 
        AND up.is_active = true
        AND up.role IN ('radiologist', 'doctor', 'admin')
    )
);

-- Appointments - Healthcare professionals access
CREATE POLICY "healthcare_professionals_manage_appointments"
ON public.appointments
FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.user_profiles up
        WHERE up.id = auth.uid() 
        AND up.is_active = true
        AND up.role IN ('radiologist', 'doctor', 'admin')
    )
);

-- 11. Storage buckets for medical images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'medical-images',
    'medical-images',
    false,
    52428800, -- 50MB limit
    ARRAY['image/jpeg', 'image/png', 'image/dicom', 'application/dicom', 'image/tiff']
);

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'medical-reports',
    'medical-reports',
    false,
    10485760, -- 10MB limit
    ARRAY['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
);

-- 12. Storage RLS policies - Pattern 1: Private user storage
CREATE POLICY "healthcare_professionals_view_medical_images"
ON storage.objects
FOR SELECT
TO authenticated
USING (
    bucket_id = 'medical-images' 
    AND EXISTS (
        SELECT 1 FROM public.user_profiles up
        WHERE up.id = auth.uid() 
        AND up.is_active = true
        AND up.role IN ('radiologist', 'doctor', 'admin')
    )
);

CREATE POLICY "healthcare_professionals_upload_medical_images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'medical-images' 
    AND EXISTS (
        SELECT 1 FROM public.user_profiles up
        WHERE up.id = auth.uid() 
        AND up.is_active = true
        AND up.role IN ('radiologist', 'doctor', 'admin')
    )
);

CREATE POLICY "healthcare_professionals_manage_medical_images"
ON storage.objects
FOR UPDATE, DELETE
TO authenticated
USING (
    bucket_id = 'medical-images' 
    AND (
        owner = auth.uid() 
        OR public.is_admin_from_auth()
    )
);

-- Report storage policies
CREATE POLICY "healthcare_professionals_view_reports"
ON storage.objects
FOR SELECT
TO authenticated
USING (
    bucket_id = 'medical-reports' 
    AND EXISTS (
        SELECT 1 FROM public.user_profiles up
        WHERE up.id = auth.uid() 
        AND up.is_active = true
        AND up.role IN ('radiologist', 'doctor', 'admin')
    )
);

CREATE POLICY "healthcare_professionals_upload_reports"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'medical-reports' 
    AND EXISTS (
        SELECT 1 FROM public.user_profiles up
        WHERE up.id = auth.uid() 
        AND up.is_active = true
        AND up.role IN ('radiologist', 'doctor', 'admin')
    )
);

-- 13. Functions for automatic profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, full_name, role)
  VALUES (
    NEW.id, 
    NEW.email, 
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'doctor')::public.user_role
  );  
  RETURN NEW;
END;
$$;

-- Trigger for new user creation
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 14. Update timestamp function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

-- Apply update triggers
CREATE TRIGGER update_user_profiles_updated_at
    BEFORE UPDATE ON public.user_profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_patients_updated_at
    BEFORE UPDATE ON public.patients
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_medical_reports_updated_at
    BEFORE UPDATE ON public.medical_reports
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_appointments_updated_at
    BEFORE UPDATE ON public.appointments
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 15. Mock Data for Healthcare Platform
DO $$
DECLARE
    radiologist_uuid UUID := gen_random_uuid();
    doctor_uuid UUID := gen_random_uuid();
    admin_uuid UUID := gen_random_uuid();
    patient1_uuid UUID := gen_random_uuid();
    patient2_uuid UUID := gen_random_uuid();
    patient3_uuid UUID := gen_random_uuid();
    image1_uuid UUID := gen_random_uuid();
    image2_uuid UUID := gen_random_uuid();
    analysis1_uuid UUID := gen_random_uuid();
    analysis2_uuid UUID := gen_random_uuid();
BEGIN
    -- Create auth users with required fields for healthcare platform
    INSERT INTO auth.users (
        id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
        created_at, updated_at, raw_user_meta_data, raw_app_meta_data,
        is_sso_user, is_anonymous, confirmation_token, confirmation_sent_at,
        recovery_token, recovery_sent_at, email_change_token_new, email_change,
        email_change_sent_at, email_change_token_current, email_change_confirm_status,
        reauthentication_token, reauthentication_sent_at, phone, phone_change,
        phone_change_token, phone_change_sent_at
    ) VALUES
        (radiologist_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'dr.sarah@hospital.com', crypt('Radiology123!', gen_salt('bf', 10)), now(), now(), now(),
         '{"full_name": "Dr. Sarah Johnson", "role": "radiologist"}'::jsonb, '{"provider": "email", "providers": ["email"]}'::jsonb,
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null),
        (doctor_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'dr.michael@clinic.com', crypt('Doctor456!', gen_salt('bf', 10)), now(), now(), now(),
         '{"full_name": "Dr. Michael Chen", "role": "doctor"}'::jsonb, '{"provider": "email", "providers": ["email"]}'::jsonb,
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null),
        (admin_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'admin@medcenter.com', crypt('Admin789!', gen_salt('bf', 10)), now(), now(), now(),
         '{"full_name": "Admin User", "role": "admin"}'::jsonb, '{"provider": "email", "providers": ["email"]}'::jsonb,
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null);

    -- Create patients
    INSERT INTO public.patients (id, patient_id, mrn, full_name, date_of_birth, age, gender, phone, email, created_by)
    VALUES
        (patient1_uuid, 'P-12345', 'MRN-789456', 'Maria Rodriguez', '1972-03-15', 52, 'female', '(555) 123-4567', 'maria.rodriguez@email.com', radiologist_uuid),
        (patient2_uuid, 'P-12346', 'MRN-789457', 'Jennifer Smith', '1979-07-22', 45, 'female', '(555) 234-5678', 'jennifer.smith@email.com', doctor_uuid),
        (patient3_uuid, 'P-12347', 'MRN-789458', 'Lisa Johnson', '1966-11-08', 58, 'female', '(555) 345-6789', 'lisa.johnson@email.com', radiologist_uuid);

    -- Create medical images
    INSERT INTO public.medical_images (id, patient_id, uploaded_by, image_type, storage_path, file_name, file_size, mime_type, acquisition_date)
    VALUES
        (image1_uuid, patient1_uuid, radiologist_uuid, 'mammogram', 'medical-images/patient-1/mammogram-2025-01-08.dcm', 'mammogram-2025-01-08.dcm', 2048000, 'application/dicom', '2025-01-08'),
        (image2_uuid, patient2_uuid, doctor_uuid, 'mammogram', 'medical-images/patient-2/mammogram-2025-01-07.dcm', 'mammogram-2025-01-07.dcm', 1856000, 'application/dicom', '2025-01-07');

    -- Create AI analysis results
    INSERT INTO public.ai_analysis_results (id, patient_id, image_id, analyzed_by, status, prediction_result, confidence_score, risk_assessment, ai_model_version, processing_time_ms, completed_at)
    VALUES
        (analysis1_uuid, patient1_uuid, image1_uuid, radiologist_uuid, 'completed'::public.analysis_status, 'benign'::public.prediction_result, 89, 'moderate'::public.risk_level, 'ResNet-v2.1', 3500, now()),
        (analysis2_uuid, patient2_uuid, image2_uuid, doctor_uuid, 'completed'::public.analysis_status, 'normal'::public.prediction_result, 96, 'low'::public.risk_level, 'EfficientNet-v1.3', 2800, now());

    -- Create medical reports
    INSERT INTO public.medical_reports (patient_id, analysis_id, generated_by, title, content)
    VALUES
        (patient1_uuid, analysis1_uuid, radiologist_uuid, 'Mammography Analysis Report - Maria Rodriguez', '{"findings": "Benign calcifications noted", "recommendation": "Routine follow-up in 12 months"}'),
        (patient2_uuid, analysis2_uuid, doctor_uuid, 'Mammography Analysis Report - Jennifer Smith', '{"findings": "Normal breast tissue", "recommendation": "Continue routine screening"}');

    -- Create appointments
    INSERT INTO public.appointments (patient_id, scheduled_by, appointment_date, appointment_type, status, notes)
    VALUES
        (patient1_uuid, radiologist_uuid, '2025-07-15 10:00:00+00', 'follow_up', 'scheduled', 'Follow-up mammography screening'),
        (patient2_uuid, doctor_uuid, '2026-01-07 14:30:00+00', 'routine_screening', 'scheduled', 'Annual mammography screening');

EXCEPTION
    WHEN foreign_key_violation THEN
        RAISE NOTICE 'Foreign key error: %', SQLERRM;
    WHEN unique_violation THEN
        RAISE NOTICE 'Unique constraint error: %', SQLERRM;
    WHEN OTHERS THEN
        RAISE NOTICE 'Unexpected error: %', SQLERRM;
END $$;