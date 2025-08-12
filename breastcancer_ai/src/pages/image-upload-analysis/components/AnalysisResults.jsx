import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const AnalysisResults = ({ 
  results = null, 
  onSaveResults = () => {},
  onGenerateReport = () => {},
  onRequestReview = () => {},
  onStartNewAnalysis = () => {},
  patientData = null 
}) => {
  const [activeTab, setActiveTab] = useState('overview');

  const mockResults = results || {
    prediction: 'Normal',
    confidence: 94.7,
    riskLevel: 'Low',
    classification: {
      normal: 94.7,
      benign: 4.2,
      malignant: 1.1
    },
    findings: [
      'No suspicious masses detected',
      'Normal breast tissue density (BI-RADS Category B)',
      'No architectural distortion observed',
      'No calcifications of concern identified',
      'Symmetrical breast tissue pattern'
    ],
    recommendations: [
      'Continue routine screening mammography',
      'Next mammogram recommended in 12 months',
      'No immediate follow-up required',
      'Maintain current breast health practices'
    ],
    technicalDetails: {
      modelVersion: 'BreastAI-v2.1.3',
      processingTime: '2m 47s',
      imageQuality: 'Excellent',
      artifacts: 'None detected',
      preprocessing: 'Standard enhancement applied'
    },
    gradCamRegions: [
      { x: 120, y: 85, width: 45, height: 38, intensity: 0.15, description: 'Normal tissue density variation' },
      { x: 200, y: 150, width: 32, height: 28, intensity: 0.08, description: 'Fibroglandular tissue' }
    ]
  };

  const getRiskLevelColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'high': return 'text-error bg-error/10 border-error/20';
      case 'moderate': return 'text-warning bg-warning/10 border-warning/20';
      case 'low': return 'text-success bg-success/10 border-success/20';
      default: return 'text-muted-foreground bg-muted border-border';
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 90) return 'text-success';
    if (confidence >= 70) return 'text-warning';
    return 'text-error';
  };

  if (!results && !mockResults) {
    return null;
  }

  const currentResults = results || mockResults;

  return (
    <div className="bg-card border border-border rounded-lg h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-heading font-semibold text-foreground">Analysis Results</h3>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-success rounded-full"></div>
            <span className="text-sm font-medium text-success">Analysis Complete</span>
          </div>
        </div>

        {patientData && (
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <Icon name="User" size={20} className="text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">
                  {patientData?.firstName} {patientData?.lastName}
                </p>
                <p className="text-sm text-muted-foreground">
                  MRN: {patientData?.medicalRecordNumber} • Study Date: {patientData?.studyDate}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
      {/* Tabs */}
      <div className="flex border-b border-border">
        {[
          { id: 'overview', label: 'Overview', icon: 'BarChart3' },
          { id: 'findings', label: 'Findings', icon: 'Search' },
          { id: 'technical', label: 'Technical', icon: 'Settings' }
        ]?.map((tab) => (
          <button
            key={tab?.id}
            onClick={() => setActiveTab(tab?.id)}
            className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium medical-hover ${
              activeTab === tab?.id
                ? 'text-primary border-b-2 border-primary bg-primary/5' :'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Icon name={tab?.icon} size={16} />
            <span>{tab?.label}</span>
          </button>
        ))}
      </div>
      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Primary Result */}
            <div className="text-center p-6 bg-muted/50 rounded-lg">
              <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Icon name="CheckCircle" size={32} className="text-success" />
              </div>
              <h4 className="text-2xl font-heading font-bold text-foreground mb-2">
                {currentResults?.prediction}
              </h4>
              <p className="text-muted-foreground mb-4">
                AI Classification Result
              </p>
              <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full border ${getRiskLevelColor(currentResults?.riskLevel)}`}>
                <span className="text-sm font-medium">{currentResults?.riskLevel} Risk Level</span>
              </div>
            </div>

            {/* Confidence Score */}
            <div className="p-6 bg-muted/50 rounded-lg">
              <div className="flex items-center justify-between mb-4">
                <h5 className="font-heading font-semibold text-foreground">Confidence Score</h5>
                <span className={`text-2xl font-bold ${getConfidenceColor(currentResults?.confidence)}`}>
                  {currentResults?.confidence}%
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-3">
                <div 
                  className={`h-3 rounded-full medical-transition ${
                    currentResults?.confidence >= 90 ? 'bg-success' :
                    currentResults?.confidence >= 70 ? 'bg-warning' : 'bg-error'
                  }`}
                  style={{ width: `${currentResults?.confidence}%` }}
                ></div>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                High confidence indicates reliable AI prediction
              </p>
            </div>

            {/* Classification Breakdown */}
            <div className="p-6 bg-muted/50 rounded-lg">
              <h5 className="font-heading font-semibold text-foreground mb-4">Classification Breakdown</h5>
              <div className="space-y-3">
                {Object.entries(currentResults?.classification)?.map(([type, percentage]) => (
                  <div key={type} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${
                        type === 'normal' ? 'bg-success' :
                        type === 'benign' ? 'bg-warning' : 'bg-error'
                      }`}></div>
                      <span className="text-sm font-medium text-foreground capitalize">{type}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-24 bg-muted rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            type === 'normal' ? 'bg-success' :
                            type === 'benign' ? 'bg-warning' : 'bg-error'
                          }`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium text-foreground w-12 text-right">
                        {percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'findings' && (
          <div className="space-y-6">
            {/* Key Findings */}
            <div>
              <h5 className="font-heading font-semibold text-foreground mb-4">Key Findings</h5>
              <div className="space-y-3">
                {currentResults?.findings?.map((finding, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-muted/50 rounded-lg">
                    <Icon name="CheckCircle" size={16} className="text-success mt-0.5" />
                    <p className="text-sm text-foreground">{finding}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            <div>
              <h5 className="font-heading font-semibold text-foreground mb-4">Recommendations</h5>
              <div className="space-y-3">
                {currentResults?.recommendations?.map((recommendation, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-accent/5 border border-accent/20 rounded-lg">
                    <Icon name="Lightbulb" size={16} className="text-accent mt-0.5" />
                    <p className="text-sm text-foreground">{recommendation}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Grad-CAM Regions */}
            <div>
              <h5 className="font-heading font-semibold text-foreground mb-4">Areas of Interest</h5>
              <div className="space-y-3">
                {currentResults?.gradCamRegions?.map((region, index) => (
                  <div key={index} className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground">Region {index + 1}</span>
                      <span className="text-sm text-muted-foreground">
                        Intensity: {(region?.intensity * 100)?.toFixed(1)}%
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{region?.description}</p>
                    <div className="mt-2 text-xs text-muted-foreground">
                      Position: ({region?.x}, {region?.y}) • Size: {region?.width}×{region?.height}px
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'technical' && (
          <div className="space-y-6">
            {/* Technical Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(currentResults?.technicalDetails)?.map(([key, value]) => (
                <div key={key} className="p-4 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground capitalize mb-1">
                    {key?.replace(/([A-Z])/g, ' $1')?.trim()}
                  </p>
                  <p className="font-medium text-foreground">{value}</p>
                </div>
              ))}
            </div>

            {/* Model Information */}
            <div className="p-6 bg-muted/50 rounded-lg">
              <h5 className="font-heading font-semibold text-foreground mb-4">AI Model Information</h5>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Model Architecture:</span>
                  <span className="font-medium text-foreground">ResNet-50 + Vision Transformer</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Training Dataset:</span>
                  <span className="font-medium text-foreground">100,000+ mammogram images</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Validation Accuracy:</span>
                  <span className="font-medium text-foreground">98.7%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Sensitivity:</span>
                  <span className="font-medium text-foreground">98.7%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Specificity:</span>
                  <span className="font-medium text-foreground">95.2%</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      {/* Action Buttons */}
      <div className="p-6 border-t border-border">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <Button
            variant="default"
            size="sm"
            iconName="Save"
            iconPosition="left"
            onClick={onSaveResults}
          >
            Save Results
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            iconName="FileText"
            iconPosition="left"
            onClick={onGenerateReport}
          >
            Generate Report
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            iconName="Users"
            iconPosition="left"
            onClick={onRequestReview}
          >
            Request Review
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            iconName="RotateCcw"
            iconPosition="left"
            onClick={onStartNewAnalysis}
          >
            New Analysis
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AnalysisResults;