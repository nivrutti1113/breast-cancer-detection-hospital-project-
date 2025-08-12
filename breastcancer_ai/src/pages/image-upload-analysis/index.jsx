import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { imageService } from '../../services/imageService';
import { analysisService } from '../../services/analysisService';
import Header from '../../components/ui/Header';
import PatientSidebar from '../../components/ui/PatientSidebar';
import ImageUploadZone from './components/ImageUploadZone';
import ImageViewer from './components/ImageViewer';
import PatientInfoForm from './components/PatientInfoForm';
import AnalysisProgress from './components/AnalysisProgress';
import AnalysisResults from './components/AnalysisResults';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';

const ImageUploadAnalysis = () => {
  const navigate = useNavigate();
  const { user, userProfile, hasRole, loading: authLoading } = useAuth();
  
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadedImageData, setUploadedImageData] = useState(null);
  const [patientData, setPatientData] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentView, setCurrentView] = useState('upload'); // 'upload', 'processing', 'results'
  const [error, setError] = useState(null);
  const [currentAnalysisId, setCurrentAnalysisId] = useState(null);

  // Check authentication
  useEffect(() => {
    if (!authLoading && (!user || !hasRole('healthcare'))) {
      navigate('/login');
    }
  }, [user, hasRole, authLoading, navigate]);

  useEffect(() => {
    // Auto-open sidebar on desktop
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleFileUpload = async (file) => {
    if (file === null) {
      // Remove file
      setUploadedFile(null);
      setUploadedImageData(null);
      setCurrentView('upload');
      setAnalysisResults(null);
      setError(null);
    } else {
      setUploadedFile(file);
      setUploadedImageData(null);
      setCurrentView('upload');
      setError(null);
    }
  };

  const handlePatientFormSubmit = async (formData) => {
    try {
      setError(null);
      setPatientData(formData);
      setIsProcessing(true);
      setCurrentView('processing');

      // First, upload the medical image
      if (uploadedFile && formData.selectedPatientId) {
        const imageMetadata = {
          imageType: 'mammogram',
          acquisitionDate: formData.acquisitionDate || new Date().toISOString().split('T')[0],
          machineInfo: formData.machineInfo,
          dicomMetadata: formData.dicomMetadata
        };

        const uploadResult = await imageService.uploadMedicalImage(
          uploadedFile, 
          formData.selectedPatientId, 
          imageMetadata
        );

        setUploadedImageData(uploadResult);

        // Create analysis record
        const analysisData = await analysisService.createAnalysis({
          patientId: formData.selectedPatientId,
          imageId: uploadResult.metadata.id,
          aiModelVersion: 'ResNet-v2.1'
        });

        setCurrentAnalysisId(analysisData.id);

        // Start AI processing (mock)
        setTimeout(() => {
          processAIAnalysis(analysisData.id, formData);
        }, 2000);
      }
    } catch (error) {
      console.error('Patient form submit error:', error);
      setError('Failed to start analysis. Please try again.');
      setIsProcessing(false);
      setCurrentView('upload');
    }
  };

  const processAIAnalysis = async (analysisId, patientData) => {
    try {
      // Process with mock AI
      const aiResults = await analysisService.processImageWithAI(
        uploadedImageData.metadata.id, 
        patientData
      );

      // Update analysis with results
      const updatedAnalysis = await analysisService.updateAnalysisResults(
        analysisId, 
        aiResults
      );

      setAnalysisResults({
        ...updatedAnalysis,
        ...aiResults,
        imageUrl: uploadedImageData.publicUrl
      });

      handleAnalysisComplete(updatedAnalysis);
    } catch (error) {
      console.error('AI processing error:', error);
      setError('AI analysis failed. Please try again.');
      setIsProcessing(false);
      setCurrentView('upload');
    }
  };

  const handleAnalysisComplete = (results) => {
    setAnalysisResults(results);
    setIsProcessing(false);
    setCurrentView('results');
  };

  const handleCancelAnalysis = () => {
    setIsProcessing(false);
    setCurrentView('upload');
    // TODO: Cancel actual analysis if in progress
  };

  const handleSaveResults = async () => {
    try {
      if (analysisResults?.id) {
        // Results are already saved in database through analysisService
        alert('Results saved successfully to patient record');
      } else {
        throw new Error('No analysis results to save');
      }
    } catch (error) {
      console.error('Save results error:', error);
      setError('Failed to save results. Please try again.');
    }
  };

  const handleGenerateReport = () => {
    navigate('/medical-report-generation', { 
      state: { 
        patientData, 
        analysisResults, 
        imageFile: uploadedFile,
        imageData: uploadedImageData
      } 
    });
  };

  const handleRequestReview = () => {
    // TODO: Implement peer review request functionality
    alert('Peer review request functionality will be implemented');
  };

  const handleStartNewAnalysis = () => {
    setUploadedFile(null);
    setUploadedImageData(null);
    setPatientData(null);
    setAnalysisResults(null);
    setIsProcessing(false);
    setCurrentView('upload');
    setError(null);
    setCurrentAnalysisId(null);
  };

  const handleNotificationClick = (notification) => {
    console.log('Notification clicked:', notification);
  };

  const handlePatientSelect = (patient) => {
    console.log('Patient selected:', patient);
    setIsSidebarOpen(false);
  };

  const handleQuickAction = (action, data) => {
    console.log('Quick action:', action, data);
    switch (action) {
      case 'schedule': 
        alert('Opening appointment scheduler...');
        break;
      case 'report': 
        navigate('/medical-report-generation');
        break;
      case 'message': 
        alert('Opening patient messaging...');
        break;
      default:
        break;
    }
  };

  // Show loading state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header 
        userData={userProfile ? {
          name: userProfile.full_name,
          role: userProfile.role,
          email: userProfile.email,
          credentials: userProfile.credentials
        } : null}
        notificationCount={3}
        onNotificationClick={handleNotificationClick}
      />
      <div className="pt-16 flex">
        {/* Main Content */}
        <div className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'lg:mr-80' : ''}`}>
          <div className="p-6">
            {/* Page Header */}
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-heading font-bold text-foreground mb-2">
                    Image Upload & Analysis
                  </h1>
                  <p className="text-muted-foreground">
                    Upload mammogram images for AI-powered breast cancer detection and analysis
                  </p>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Button
                    variant="outline"
                    size="sm"
                    iconName="Users"
                    iconPosition="left"
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  >
                    Patient Context
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    iconName="History"
                    iconPosition="left"
                    onClick={() => navigate('/patient-records-management')}
                  >
                    View Records
                  </Button>
                </div>
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="mb-6 p-4 bg-error/10 border border-error/20 rounded-lg">
                <div className="flex items-start space-x-3">
                  <Icon name="AlertCircle" size={20} className="text-error mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-error mb-1">Error</p>
                    <p className="text-sm text-error/80">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Progress Indicator */}
            <div className="mb-6">
              <div className="flex items-center space-x-4">
                {[
                  { step: 1, label: 'Upload Image', view: 'upload' },
                  { step: 2, label: 'AI Processing', view: 'processing' },
                  { step: 3, label: 'View Results', view: 'results' }
                ]?.map((item, index) => (
                  <React.Fragment key={item?.step}>
                    <div className="flex items-center space-x-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        currentView === item?.view ? 'bg-primary text-primary-foreground' :
                        (currentView === 'processing' && item?.view === 'upload') || 
                        (currentView === 'results' && (item?.view === 'upload' || item?.view === 'processing'))
                          ? 'bg-success text-success-foreground': 'bg-muted text-muted-foreground'
                      }`}>
                        {(currentView === 'processing' && item?.view === 'upload') || 
                         (currentView === 'results' && (item?.view === 'upload' || item?.view === 'processing')) ? (
                          <Icon name="Check" size={16} />
                        ) : (
                          item?.step
                        )}
                      </div>
                      <span className={`text-sm font-medium ${
                        currentView === item?.view ? 'text-primary' :
                        (currentView === 'processing' && item?.view === 'upload') || 
                        (currentView === 'results' && (item?.view === 'upload' || item?.view === 'processing'))
                          ? 'text-success': 'text-muted-foreground'
                      }`}>
                        {item?.label}
                      </span>
                    </div>
                    {index < 2 && (
                      <div className={`w-8 h-0.5 ${
                        (currentView === 'processing' && item?.view === 'upload') || 
                        (currentView === 'results' && (item?.view === 'upload' || item?.view === 'processing'))
                          ? 'bg-success' : 'bg-muted'
                      }`}></div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Main Content Area */}
            {currentView === 'upload' && (
              <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 h-[calc(100vh-280px)]">
                {/* Left Panel - Image Upload/Viewer */}
                <div className="xl:col-span-2 space-y-6">
                  {!uploadedFile ? (
                    <ImageUploadZone 
                      onFileUpload={handleFileUpload}
                      isProcessing={isProcessing}
                    />
                  ) : (
                    <ImageViewer 
                      imageFile={uploadedFile}
                      isProcessing={isProcessing}
                    />
                  )}
                </div>

                {/* Right Panel - Patient Form */}
                <div className="xl:col-span-3">
                  <PatientInfoForm 
                    onSubmit={handlePatientFormSubmit}
                    isProcessing={isProcessing}
                    hasUploadedFile={!!uploadedFile}
                  />
                </div>
              </div>
            )}

            {currentView === 'processing' && (
              <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 h-[calc(100vh-280px)]">
                {/* Left Panel - Image Viewer */}
                <div className="xl:col-span-2">
                  <ImageViewer 
                    imageFile={uploadedFile}
                    isProcessing={isProcessing}
                  />
                </div>

                {/* Right Panel - Analysis Progress */}
                <div className="xl:col-span-3">
                  <AnalysisProgress 
                    isProcessing={isProcessing}
                    onCancel={handleCancelAnalysis}
                    onComplete={handleAnalysisComplete}
                    patientData={patientData}
                    imageFile={uploadedFile}
                  />
                </div>
              </div>
            )}

            {currentView === 'results' && (
              <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 h-[calc(100vh-280px)]">
                {/* Left Panel - Image Viewer */}
                <div className="xl:col-span-2">
                  <ImageViewer 
                    imageFile={uploadedFile}
                    isProcessing={false}
                  />
                </div>

                {/* Right Panel - Analysis Results */}
                <div className="xl:col-span-3">
                  <AnalysisResults 
                    results={analysisResults}
                    onSaveResults={handleSaveResults}
                    onGenerateReport={handleGenerateReport}
                    onRequestReview={handleRequestReview}
                    onStartNewAnalysis={handleStartNewAnalysis}
                    patientData={patientData}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Patient Sidebar */}
        <PatientSidebar 
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          onPatientSelect={handlePatientSelect}
          onQuickAction={handleQuickAction}
        />
      </div>
    </div>
  );
};

export default ImageUploadAnalysis;