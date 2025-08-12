import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import PatientSidebar from '../../components/ui/PatientSidebar';
import ImageViewer from './components/ImageViewer';
import ReportBuilder from './components/ReportBuilder';
import ReportPreview from './components/ReportPreview';
import TemplateManager from './components/TemplateManager';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';

const MedicalReportGeneration = () => {
  const navigate = useNavigate();
  const [isPatientSidebarOpen, setIsPatientSidebarOpen] = useState(false);
  const [showImageOverlays, setShowImageOverlays] = useState(true);
  const [showReportPreview, setShowReportPreview] = useState(false);
  const [showTemplateManager, setShowTemplateManager] = useState(false);
  const [currentPatient, setCurrentPatient] = useState(null);
  const [currentImage, setCurrentImage] = useState(null);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [reportData, setReportData] = useState({});
  const [notifications, setNotifications] = useState([]);

  // Mock data initialization
  useEffect(() => {
    const mockPatient = {
      id: 'P-12345',
      name: 'Maria Rodriguez',
      age: 52,
      mrn: 'MRN-789456',
      dob: '1971-03-15',
      phone: '(555) 123-4567',
      email: 'maria.rodriguez@email.com',
      address: '123 Main St, Springfield, IL 62701',
      insurance: 'Blue Cross Blue Shield',
      referringPhysician: 'Dr. Michael Chen',
      clinicalHistory: 'Family history of breast cancer. Previous normal mammogram 12 months ago.',
      lastVisit: '2025-01-11'
    };

    const mockImage = {
      id: 'IMG-2025-001',
      patientId: 'P-12345',
      filename: 'mammogram_2025_01_11.dcm',
      uploadDate: '2025-01-11T08:30:00Z',
      imageUrl: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=600&fit=crop',
      metadata: {
        studyDate: '2025-01-11',
        modality: 'MG',
        bodyPart: 'BREAST',
        view: 'MLO',
        laterality: 'L'
      }
    };

    const mockAI = {
      prediction: 'Benign',
      confidence: 0.94,
      riskScore: 0.23,
      findings: [
        { 
          type: 'mass', 
          location: { x: 45, y: 60 }, 
          confidence: 0.89, 
          description: 'Well-circumscribed mass measuring approximately 1.2 cm in the upper outer quadrant, left breast' 
        },
        { 
          type: 'calcification', 
          location: { x: 30, y: 40 }, 
          confidence: 0.76, 
          description: 'Scattered benign-appearing microcalcifications in the central region, right breast' 
        }
      ],
      recommendations: [
        'Continue routine annual screening',
        'Consider ultrasound correlation if clinically indicated',
        'Patient counseling regarding benign findings'
      ],
      processingTime: '2.3 seconds',
      modelVersion: 'v2.1.0'
    };

    setCurrentPatient(mockPatient);
    setCurrentImage(mockImage);
    setAiAnalysis(mockAI);

    // Initialize notifications
    setNotifications([
      { id: 1, type: 'info', message: 'AI analysis completed successfully', timestamp: new Date() },
      { id: 2, type: 'reminder', message: 'Report draft auto-saved', timestamp: new Date(Date.now() - 300000) }
    ]);
  }, []);

  const handlePatientSidebarToggle = () => {
    setIsPatientSidebarOpen(!isPatientSidebarOpen);
  };

  const handleImageOverlayToggle = () => {
    setShowImageOverlays(!showImageOverlays);
  };

  const handleAnnotationAdd = (annotation) => {
    console.log('New annotation added:', annotation);
    // Handle annotation logic here
  };

  const handleReportSave = (reportPayload) => {
    setReportData(reportPayload);
    setNotifications(prev => [...prev, {
      id: Date.now(),
      type: 'success',
      message: 'Report draft saved successfully',
      timestamp: new Date()
    }]);
    console.log('Report saved:', reportPayload);
  };

  const handleReportExport = (exportData) => {
    console.log('Exporting report:', exportData);
    setNotifications(prev => [...prev, {
      id: Date.now(),
      type: 'success',
      message: `Report exported as ${exportData?.format?.toUpperCase()}`,
      timestamp: new Date()
    }]);
  };

  const handleReportPreview = () => {
    setShowReportPreview(true);
  };

  const handleTemplateSelect = (template) => {
    console.log('Template selected:', template);
    setNotifications(prev => [...prev, {
      id: Date.now(),
      type: 'info',
      message: `Template "${template?.name}" applied`,
      timestamp: new Date()
    }]);
  };

  const handleTemplateCreate = () => {
    console.log('Creating new template');
    // Navigate to template creation or show creation modal
  };

  const handlePatientSelect = (patient) => {
    setCurrentPatient(patient);
    setIsPatientSidebarOpen(false);
    console.log('Patient selected:', patient);
  };

  const handleQuickAction = (action, data) => {
    console.log('Quick action:', action, data);
    switch (action) {
      case 'schedule':
        // Handle scheduling
        break;
      case 'report':
        // Handle report generation
        break;
      case 'message':
        // Handle messaging
        break;
      default:
        break;
    }
  };

  const handleNotificationClick = (notification) => {
    console.log('Notification clicked:', notification);
    // Handle notification action
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <Header
        userData={{
          name: 'Dr. Sarah Johnson',
          role: 'Radiologist',
          email: 'sarah.johnson@hospital.com',
          credentials: 'MD, FACR'
        }}
        notificationCount={notifications?.filter(n => n?.type !== 'success')?.length}
        onNotificationClick={handleNotificationClick}
      />
      {/* Main Content */}
      <div className="pt-16 h-screen flex">
        {/* Left Panel - Image Viewer */}
        <div className="w-2/5 border-r border-border">
          <ImageViewer
            imageData={currentImage}
            imageFile={currentImage}
            aiAnalysis={aiAnalysis}
            onAnnotationAdd={handleAnnotationAdd}
            showOverlays={showImageOverlays}
            onOverlayToggle={handleImageOverlayToggle}
          />
        </div>

        {/* Right Panel - Report Builder */}
        <div className="flex-1 flex flex-col">
          {/* Report Builder Header */}
          <div className="flex items-center justify-between p-4 border-b border-border bg-card">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-heading font-semibold text-foreground">
                Medical Report Generation
              </h1>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-success rounded-full"></div>
                <span className="text-sm text-muted-foreground">AI Analysis Complete</span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                iconName="Template"
                iconPosition="left"
                onClick={() => setShowTemplateManager(true)}
              >
                Templates
              </Button>
              <Button
                variant="outline"
                size="sm"
                iconName="Users"
                iconPosition="left"
                onClick={handlePatientSidebarToggle}
              >
                Patient Info
              </Button>
            </div>
          </div>

          {/* Report Builder Content */}
          <div className="flex-1">
            <ReportBuilder
              patientData={currentPatient}
              aiAnalysis={aiAnalysis}
              onSave={handleReportSave}
              onExport={handleReportExport}
              onPreview={handleReportPreview}
            />
          </div>
        </div>

        {/* Patient Sidebar */}
        <PatientSidebar
          isOpen={isPatientSidebarOpen}
          onClose={() => setIsPatientSidebarOpen(false)}
          patientData={currentPatient}
          onPatientSelect={handlePatientSelect}
          onQuickAction={handleQuickAction}
        />
      </div>
      {/* Modals */}
      {showReportPreview && (
        <ReportPreview
          reportData={reportData}
          patientData={currentPatient}
          onClose={() => setShowReportPreview(false)}
          onPrint={handlePrint}
          onExport={handleReportExport}
        />
      )}
      {showTemplateManager && (
        <TemplateManager
          isOpen={showTemplateManager}
          onClose={() => setShowTemplateManager(false)}
          onTemplateSelect={handleTemplateSelect}
          onTemplateCreate={handleTemplateCreate}
        />
      )}
      {/* Quick Actions Floating Button */}
      <div className="fixed bottom-6 right-6 z-floating">
        <div className="flex flex-col space-y-2">
          <Button
            variant="default"
            size="icon"
            iconName="FileText"
            onClick={handleReportPreview}
            className="rounded-full medical-shadow-lg"
            title="Preview Report"
          />
          <Button
            variant="outline"
            size="icon"
            iconName="Save"
            onClick={() => handleReportSave(reportData)}
            className="rounded-full medical-shadow-lg bg-card"
            title="Save Report"
          />
        </div>
      </div>
      {/* Status Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border px-6 py-2 z-status">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-4 text-muted-foreground">
            <span>Patient: {currentPatient?.name}</span>
            <span>•</span>
            <span>Study: {currentImage?.metadata?.studyDate}</span>
            <span>•</span>
            <span>AI Confidence: {Math.round((aiAnalysis?.confidence || 0) * 100)}%</span>
          </div>
          <div className="flex items-center space-x-2 text-muted-foreground">
            <Icon name="Clock" size={14} />
            <span>Last saved: {new Date()?.toLocaleTimeString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedicalReportGeneration;