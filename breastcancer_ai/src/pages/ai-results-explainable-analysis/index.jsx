import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from '../../components/ui/Header';
import PatientSidebar from '../../components/ui/PatientSidebar';
import MammogramViewer from './components/MammogramViewer';
import AIAnalysisPanel from './components/AIAnalysisPanel';
import ClinicalRecommendations from './components/ClinicalRecommendations';
import PredictionTimeline from './components/PredictionTimeline';
import ActionPanel from './components/ActionPanel';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';

const AIResultsExplainableAnalysis = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [activeView, setActiveView] = useState('analysis');
  const [isLoading, setIsLoading] = useState(true);
  const [analysisData, setAnalysisData] = useState(null);

  // Mock current analysis data
  const mockAnalysisData = {
    caseId: 'CASE-2025-001',
    patientId: 'P-12345',
    patientName: 'Maria Rodriguez',
    analysisDate: '2025-01-08T14:30:00Z',
    status: 'completed',
    urgency: 'high',
    imageData: {
      id: 'IMG-12345',
      url: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=600&fit=crop',
      type: 'Mammogram - MLO View',
      captureDate: '2025-01-08',
      quality: 'Excellent'
    },
    aiPrediction: {
      classification: 'suspicious',
      confidence: 0.924,
      riskScore: 7.8,
      processingTime: '2.3s'
    }
  };

  useEffect(() => {
    // Simulate loading analysis data
    const loadAnalysisData = async () => {
      setIsLoading(true);
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));
        setAnalysisData(mockAnalysisData);
      } catch (error) {
        console.error('Error loading analysis data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadAnalysisData();
  }, []);

  const handleRegionClick = (region) => {
    setSelectedRegion(region);
  };

  const handleAnnotationAdd = (annotation) => {
    console.log('Annotation added:', annotation);
  };

  const handleCompareCase = () => {
    console.log('Compare similar cases');
  };

  const handleViewDetails = (caseData) => {
    console.log('View case details:', caseData);
  };

  const handleActionTaken = (actionId) => {
    console.log('Action taken:', actionId);
  };

  const handleConsultationRequest = (consultation) => {
    console.log('Consultation requested:', consultation);
  };

  const handleReportGenerate = () => {
    navigate('/medical-report-generation', { 
      state: { 
        analysisData: mockAnalysisData,
        source: 'ai-analysis'
      }
    });
  };

  const handleTimelineItemClick = (prediction) => {
    console.log('Timeline item clicked:', prediction);
  };

  const handleTrendAnalysis = () => {
    console.log('Trend analysis requested');
  };

  const handleCaseShare = (options) => {
    console.log('Case shared with options:', options);
  };

  const handleHISIntegration = (systemId) => {
    console.log('HIS integration:', systemId);
  };

  const handlePrintResults = () => {
    window.print();
  };

  const handleExportData = (format) => {
    console.log('Export data in format:', format);
  };

  const handleSaveAnnotations = () => {
    console.log('Annotations saved');
  };

  const handlePatientSelect = (patient) => {
    console.log('Patient selected:', patient);
    setIsSidebarOpen(false);
  };

  const handleQuickAction = (action, data) => {
    console.log('Quick action:', action, data);
  };

  const handleNotificationClick = (notification) => {
    console.log('Notification clicked:', notification);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header 
          notificationCount={3}
          onNotificationClick={handleNotificationClick}
        />
        <div className="pt-16 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading analysis results...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header 
        notificationCount={3}
        onNotificationClick={handleNotificationClick}
      />
      <div className="pt-16 flex">
        {/* Main Content */}
        <div className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'mr-80' : ''}`}>
          {/* Page Header */}
          <div className="p-6 border-b border-border bg-card">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-2xl font-heading font-bold text-foreground">
                  AI Results & Explainable Analysis
                </h1>
                <p className="text-muted-foreground">
                  Case {analysisData?.caseId} • Patient: {analysisData?.patientName} • 
                  {new Date(analysisData?.analysisDate)?.toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-success rounded-full"></div>
                  <span className="text-sm text-muted-foreground">Analysis Complete</span>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  iconName="PanelRight"
                  iconPosition="left"
                >
                  Patient Context
                </Button>
              </div>
            </div>

            {/* Status Bar */}
            <div className="flex items-center space-x-6 text-sm">
              <div className="flex items-center space-x-2">
                <Icon name="Brain" size={16} className="text-primary" />
                <span className="text-muted-foreground">AI Confidence:</span>
                <span className="font-medium text-foreground">
                  {Math.round(analysisData?.aiPrediction?.confidence * 100)}%
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Icon name="AlertTriangle" size={16} className="text-warning" />
                <span className="text-muted-foreground">Risk Score:</span>
                <span className="font-medium text-foreground">
                  {analysisData?.aiPrediction?.riskScore}/10
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Icon name="Clock" size={16} className="text-accent" />
                <span className="text-muted-foreground">Processing Time:</span>
                <span className="font-medium text-foreground">
                  {analysisData?.aiPrediction?.processingTime}
                </span>
              </div>
            </div>
          </div>

          {/* View Toggle */}
          <div className="p-4 border-b border-border bg-muted/30">
            <div className="flex items-center space-x-1">
              {[
                { id: 'analysis', label: 'Analysis View', icon: 'Brain' },
                { id: 'timeline', label: 'Timeline View', icon: 'Clock' },
                { id: 'actions', label: 'Actions', icon: 'Settings' }
              ]?.map((view) => (
                <button
                  key={view?.id}
                  onClick={() => setActiveView(view?.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium medical-hover ${
                    activeView === view?.id
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  <Icon name={view?.icon} size={16} />
                  <span>{view?.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="p-6">
            {activeView === 'analysis' && (
              <div className="grid grid-cols-12 gap-6 h-[calc(100vh-280px)]">
                {/* Left Panel - Mammogram Viewer */}
                <div className="col-span-5">
                  <MammogramViewer
                    imageData={analysisData?.imageData}
                    onRegionClick={handleRegionClick}
                    onAnnotationAdd={handleAnnotationAdd}
                  />
                </div>

                {/* Center Panel - AI Analysis */}
                <div className="col-span-4">
                  <AIAnalysisPanel
                    analysisData={analysisData}
                    onCompareCase={handleCompareCase}
                    onViewDetails={handleViewDetails}
                  />
                </div>

                {/* Right Panel - Clinical Recommendations */}
                <div className="col-span-3">
                  <ClinicalRecommendations
                    onActionTaken={handleActionTaken}
                    onConsultationRequest={handleConsultationRequest}
                    onReportGenerate={handleReportGenerate}
                  />
                </div>
              </div>
            )}

            {activeView === 'timeline' && (
              <div className="grid grid-cols-12 gap-6">
                <div className="col-span-8">
                  <PredictionTimeline
                    onTimelineItemClick={handleTimelineItemClick}
                    onTrendAnalysis={handleTrendAnalysis}
                  />
                </div>
                <div className="col-span-4">
                  <AIAnalysisPanel
                    analysisData={analysisData}
                    onCompareCase={handleCompareCase}
                    onViewDetails={handleViewDetails}
                  />
                </div>
              </div>
            )}

            {activeView === 'actions' && (
              <div className="grid grid-cols-12 gap-6">
                <div className="col-span-8">
                  <div className="grid grid-cols-2 gap-6 h-[calc(100vh-280px)]">
                    <MammogramViewer
                      imageData={analysisData?.imageData}
                      onRegionClick={handleRegionClick}
                      onAnnotationAdd={handleAnnotationAdd}
                    />
                    <AIAnalysisPanel
                      analysisData={analysisData}
                      onCompareCase={handleCompareCase}
                      onViewDetails={handleViewDetails}
                    />
                  </div>
                </div>
                <div className="col-span-4">
                  <ActionPanel
                    onReportGenerate={handleReportGenerate}
                    onCaseShare={handleCaseShare}
                    onHISIntegration={handleHISIntegration}
                    onPrintResults={handlePrintResults}
                    onExportData={handleExportData}
                    onSaveAnnotations={handleSaveAnnotations}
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

export default AIResultsExplainableAnalysis;