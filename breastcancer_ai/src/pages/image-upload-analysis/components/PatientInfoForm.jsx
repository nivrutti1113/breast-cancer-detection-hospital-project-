import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { patientService } from '../../../services/patientService';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import Icon from '../../../components/AppIcon';

const PatientInfoForm = ({ onSubmit, isProcessing, hasUploadedFile }) => {
  const { user, hasRole } = useAuth();
  const [isNewPatient, setIsNewPatient] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [availablePatients, setAvailablePatients] = useState([]);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    dateOfBirth: '',
    age: '',
    gender: 'female',
    phone: '',
    email: '',
    mrn: '',
    patientId: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: ''
    },
    emergencyContact: {
      name: '',
      relationship: '',
      phone: ''
    },
    medicalHistory: {
      previousCancer: false,
      familyHistory: false,
      medications: '',
      allergies: '',
      previousMammograms: ''
    },
    acquisitionDate: new Date().toISOString().split('T')[0],
    machineInfo: {
      manufacturer: '',
      model: '',
      softwareVersion: ''
    }
  });
  const [errors, setErrors] = useState({});

  // Load existing patients on mount
  useEffect(() => {
    if (user && hasRole('healthcare')) {
      loadPatients();
    }
  }, [user, hasRole]);

  const loadPatients = async () => {
    try {
      setLoadingPatients(true);
      const patients = await patientService.getPatients();
      setAvailablePatients(patients);
    } catch (error) {
      console.error('Load patients error:', error);
      setAvailablePatients([]);
    } finally {
      setLoadingPatients(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e?.target;
    
    if (name?.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
    
    // Clear error when user starts typing
    if (errors?.[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handlePatientSelect = (patientId) => {
    const patient = availablePatients?.find(p => p.id === patientId);
    if (patient) {
      setSelectedPatient(patient);
      setIsNewPatient(false);
      // Pre-fill form with selected patient data
      setFormData(prev => ({
        ...prev,
        selectedPatientId: patient.id,
        fullName: patient.name,
        age: patient.age,
        phone: patient.phone,
        email: patient.email,
        mrn: patient.mrn,
        patientId: patient.patientId
      }));
    }
  };

  const generatePatientIds = () => {
    const timestamp = Date.now();
    setFormData(prev => ({
      ...prev,
      patientId: `P-${timestamp}`,
      mrn: `MRN-${timestamp}`
    }));
  };

  const calculateAge = (birthDate) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  };

  const handleDateOfBirthChange = (e) => {
    const birthDate = e.target.value;
    const age = calculateAge(birthDate);
    
    setFormData(prev => ({
      ...prev,
      dateOfBirth: birthDate,
      age: age.toString()
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!isNewPatient && !selectedPatient) {
      newErrors.patient = 'Please select a patient';
    }

    if (isNewPatient) {
      if (!formData?.fullName?.trim()) {
        newErrors.fullName = 'Full name is required';
      }
      
      if (!formData?.dateOfBirth) {
        newErrors.dateOfBirth = 'Date of birth is required';
      }
      
      if (!formData?.email?.trim() && !formData?.phone?.trim()) {
        newErrors.contact = 'Either email or phone number is required';
      }
    }

    if (!formData?.acquisitionDate) {
      newErrors.acquisitionDate = 'Acquisition date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors)?.length === 0;
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();

    if (!validateForm()) return;

    try {
      let patientData;
      
      if (isNewPatient) {
        // Create new patient
        const newPatientData = {
          patientId: formData.patientId || `P-${Date.now()}`,
          mrn: formData.mrn || `MRN-${Date.now()}`,
          fullName: formData.fullName,
          dateOfBirth: formData.dateOfBirth,
          age: parseInt(formData.age) || calculateAge(formData.dateOfBirth),
          gender: formData.gender,
          phone: formData.phone,
          email: formData.email,
          address: formData.address,
          emergencyContact: formData.emergencyContact,
          medicalHistory: formData.medicalHistory
        };
        
        const createdPatient = await patientService.createPatient(newPatientData);
        patientData = {
          ...formData,
          selectedPatientId: createdPatient.id,
          patientName: createdPatient.full_name,
          age: createdPatient.age
        };
      } else {
        // Use existing patient
        patientData = {
          ...formData,
          selectedPatientId: selectedPatient.id,
          patientName: selectedPatient.name,
          age: selectedPatient.age
        };
      }

      onSubmit(patientData);
    } catch (error) {
      console.error('Form submit error:', error);
      setErrors({ submit: 'Failed to process patient information. Please try again.' });
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 h-full overflow-y-auto">
      <div className="mb-6">
        <h3 className="text-lg font-heading font-semibold text-foreground mb-2">
          Patient Information
        </h3>
        <p className="text-sm text-muted-foreground">
          Select existing patient or add new patient for image analysis
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Patient Selection Toggle */}
        <div className="flex space-x-4">
          <Button
            type="button"
            variant={!isNewPatient ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setIsNewPatient(false);
              setSelectedPatient(null);
              setErrors({});
            }}
          >
            Select Existing Patient
          </Button>
          <Button
            type="button"
            variant={isNewPatient ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setIsNewPatient(true);
              setSelectedPatient(null);
              setErrors({});
              generatePatientIds();
            }}
          >
            Add New Patient
          </Button>
        </div>

        {/* Existing Patient Selection */}
        {!isNewPatient && (
          <div className="space-y-4">
            <Select
              label="Select Patient"
              placeholder={loadingPatients ? "Loading patients..." : "Choose a patient"}
              options={availablePatients?.map(patient => ({
                value: patient.id,
                label: `${patient.name} (${patient.patientId}) - Age ${patient.age}`
              })) || []}
              value={selectedPatient?.id || ''}
              onChange={(value) => handlePatientSelect(value)}
              error={errors?.patient}
              disabled={loadingPatients}
            />
            
            {selectedPatient && (
              <div className="bg-muted/30 p-4 rounded-lg">
                <h4 className="font-medium text-foreground mb-2">Selected Patient</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Name:</span>
                    <span className="ml-2 text-foreground">{selectedPatient.name}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Age:</span>
                    <span className="ml-2 text-foreground">{selectedPatient.age}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Patient ID:</span>
                    <span className="ml-2 text-foreground">{selectedPatient.patientId}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">MRN:</span>
                    <span className="ml-2 text-foreground">{selectedPatient.mrn}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* New Patient Form */}
        {isNewPatient && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Patient ID"
                name="patientId"
                value={formData?.patientId}
                onChange={handleInputChange}
                placeholder="Auto-generated"
                required
              />
              <Input
                label="MRN"
                name="mrn"
                value={formData?.mrn}
                onChange={handleInputChange}
                placeholder="Medical Record Number"
                required
              />
            </div>

            <Input
              label="Full Name"
              name="fullName"
              value={formData?.fullName}
              onChange={handleInputChange}
              placeholder="Enter patient's full name"
              error={errors?.fullName}
              required
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Date of Birth"
                name="dateOfBirth"
                type="date"
                value={formData?.dateOfBirth}
                onChange={handleDateOfBirthChange}
                error={errors?.dateOfBirth}
                required
              />
              <Input
                label="Age"
                name="age"
                type="number"
                value={formData?.age}
                onChange={handleInputChange}
                placeholder="Calculated from DOB"
                readOnly
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Phone"
                name="phone"
                type="tel"
                value={formData?.phone}
                onChange={handleInputChange}
                placeholder="(555) 123-4567"
              />
              <Input
                label="Email"
                name="email"
                type="email"
                value={formData?.email}
                onChange={handleInputChange}
                placeholder="patient@example.com"
              />
            </div>

            {errors?.contact && (
              <p className="text-sm text-error">{errors.contact}</p>
            )}
          </div>
        )}

        {/* Image Acquisition Information */}
        <div className="space-y-4">
          <h4 className="font-medium text-foreground">Image Acquisition Details</h4>
          
          <Input
            label="Acquisition Date"
            name="acquisitionDate"
            type="date"
            value={formData?.acquisitionDate}
            onChange={handleInputChange}
            error={errors?.acquisitionDate}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Machine Manufacturer"
              name="machineInfo.manufacturer"
              value={formData?.machineInfo?.manufacturer}
              onChange={handleInputChange}
              placeholder="e.g., GE Healthcare"
            />
            <Input
              label="Machine Model"
              name="machineInfo.model"
              value={formData?.machineInfo?.model}
              onChange={handleInputChange}
              placeholder="e.g., Senographe Pristina"
            />
          </div>
        </div>

        {/* Submit Error */}
        {errors?.submit && (
          <div className="p-4 bg-error/10 border border-error/20 rounded-lg">
            <div className="flex items-start space-x-3">
              <Icon name="AlertCircle" size={20} className="text-error mt-0.5" />
              <p className="text-sm text-error">{errors.submit}</p>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <Button
          type="submit"
          variant="default"
          size="lg"
          fullWidth
          loading={isProcessing}
          disabled={!hasUploadedFile}
          iconName="Play"
          iconPosition="right"
        >
          {isProcessing ? 'Starting Analysis...' : 'Start AI Analysis'}
        </Button>

        {!hasUploadedFile && (
          <p className="text-sm text-muted-foreground text-center">
            Please upload an image first to start analysis
          </p>
        )}
      </form>
    </div>
  );
};

export default PatientInfoForm;