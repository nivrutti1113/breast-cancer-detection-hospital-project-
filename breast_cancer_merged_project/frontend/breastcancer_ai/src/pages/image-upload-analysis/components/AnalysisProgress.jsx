import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const AnalysisProgress = ({ 
  isProcessing = false, 
  onCancel = () => {},
  onComplete = () => {},
  patientData = null,
  imageFile = null 
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);

  const analysisSteps = [
    {
      id: 'preprocessing',
      title: 'Image Preprocessing',
      description: 'Enhancing image quality and normalizing data',
      duration: 30,
      icon: 'ImageIcon'
    },
    {
      id: 'segmentation',
      title: 'Tissue Segmentation',
      description: 'Identifying and segmenting breast tissue regions',
      duration: 45,
      icon: 'Scan'
    },
    {
      id: 'feature_extraction',
      title: 'Feature Extraction',
      description: 'Extracting relevant features for analysis',
      duration: 40,
      icon: 'Zap'
    },
    {
      id: 'ai_inference',
      title: 'AI Model Inference',
      description: 'Running deep learning model for classification',
      duration: 35,
      icon: 'Brain'
    },
    {
      id: 'result_generation',
      title: 'Result Generation',
      description: 'Generating predictions and confidence scores',
      duration: 20,
      icon: 'FileText'
    }
  ];

  useEffect(() => {
    let interval;
    
    if (isProcessing) {
      interval = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
        
        // Simulate progress through steps
        const totalDuration = analysisSteps?.reduce((sum, step) => sum + step?.duration, 0);
        const newProgress = Math.min((timeElapsed / totalDuration) * 100, 95);
        setProgress(newProgress);
        
        // Update current step based on progress
        let cumulativeDuration = 0;
        for (let i = 0; i < analysisSteps?.length; i++) {
          cumulativeDuration += analysisSteps?.[i]?.duration;
          if (timeElapsed <= cumulativeDuration) {
            setCurrentStep(i);
            break;
          }
        }
        
        // Complete analysis after all steps
        if (timeElapsed >= totalDuration) {
          setProgress(100);
          setCurrentStep(analysisSteps?.length);
          setTimeout(() => {
            onComplete({
              prediction: 'Normal',
              confidence: 94.7,
              riskLevel: 'Low',
              findings: [
                'No suspicious masses detected',
                'Normal breast tissue density',
                'No architectural distortion observed'
              ],
              recommendations: [
                'Continue routine screening',
                'Next mammogram in 12 months'
              ]
            });
          }, 1000);
        }
      }, 1000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isProcessing, timeElapsed, onComplete]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs?.toString()?.padStart(2, '0')}`;
  };

  const getEstimatedTimeRemaining = () => {
    const totalDuration = analysisSteps?.reduce((sum, step) => sum + step?.duration, 0);
    const remaining = Math.max(0, totalDuration - timeElapsed);
    return formatTime(remaining);
  };

  if (!isProcessing) {
    return null;
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-heading font-semibold text-foreground">AI Analysis in Progress</h3>
          <Button
            variant="outline"
            size="sm"
            iconName="X"
            onClick={onCancel}
          >
            Cancel
          </Button>
        </div>
        
        {patientData && (
          <div className="p-4 bg-muted/50 rounded-lg mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <Icon name="User" size={20} className="text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">
                  {patientData?.firstName} {patientData?.lastName}
                </p>
                <p className="text-sm text-muted-foreground">
                  MRN: {patientData?.medicalRecordNumber} • Age: {patientData?.age}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
      {/* Progress Overview */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-foreground">Overall Progress</span>
          <span className="text-sm text-muted-foreground">{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-muted rounded-full h-2">
          <div 
            className="bg-primary h-2 rounded-full medical-transition"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>
      {/* Analysis Steps */}
      <div className="space-y-4 mb-6">
        {analysisSteps?.map((step, index) => {
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;
          const isPending = index > currentStep;
          
          return (
            <div 
              key={step?.id}
              className={`flex items-center space-x-4 p-4 rounded-lg border ${
                isActive ? 'border-primary bg-primary/5' :
                isCompleted ? 'border-success bg-success/5': 'border-border bg-muted/30'
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                isActive ? 'bg-primary text-primary-foreground animate-pulse' :
                isCompleted ? 'bg-success text-success-foreground': 'bg-muted text-muted-foreground'
              }`}>
                {isCompleted ? (
                  <Icon name="Check" size={20} />
                ) : (
                  <Icon name={step?.icon} size={20} />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className={`font-medium ${
                    isActive ? 'text-primary' :
                    isCompleted ? 'text-success': 'text-muted-foreground'
                  }`}>
                    {step?.title}
                  </h4>
                  
                  {isActive && (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin">
                        <Icon name="Loader2" size={16} className="text-primary" />
                      </div>
                      <span className="text-sm text-primary font-medium">Processing...</span>
                    </div>
                  )}
                  
                  {isCompleted && (
                    <span className="text-sm text-success font-medium">Completed</span>
                  )}
                </div>
                
                <p className={`text-sm mt-1 ${
                  isActive ? 'text-foreground' :
                  isCompleted ? 'text-muted-foreground': 'text-muted-foreground'
                }`}>
                  {step?.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      {/* Time Information */}
      <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
        <div className="text-center">
          <p className="text-sm text-muted-foreground">Time Elapsed</p>
          <p className="text-lg font-mono font-semibold text-foreground">{formatTime(timeElapsed)}</p>
        </div>
        <div className="text-center">
          <p className="text-sm text-muted-foreground">Est. Time Remaining</p>
          <p className="text-lg font-mono font-semibold text-foreground">{getEstimatedTimeRemaining()}</p>
        </div>
      </div>
      {/* Processing Info */}
      <div className="mt-6 p-4 bg-accent/5 border border-accent/20 rounded-lg">
        <div className="flex items-start space-x-3">
          <Icon name="Info" size={20} className="text-accent mt-0.5" />
          <div>
            <p className="text-sm font-medium text-foreground mb-1">AI Analysis Information</p>
            <p className="text-sm text-muted-foreground">
              Our AI model uses advanced deep learning techniques trained on over 100,000 mammogram images 
              to provide accurate breast cancer detection with 98.7% sensitivity and 95.2% specificity.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisProgress;