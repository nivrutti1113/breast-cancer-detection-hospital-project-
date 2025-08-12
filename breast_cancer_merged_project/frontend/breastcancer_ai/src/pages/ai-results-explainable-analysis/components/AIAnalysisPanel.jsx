import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const AIAnalysisPanel = ({ 
  analysisData = null, 
  onCompareCase = () => {},
  onViewDetails = () => {}
}) => {
  const [activeTab, setActiveTab] = useState('prediction');

  const mockAnalysisData = analysisData || {
    patientId: 'P-12345',
    imageId: 'IMG-12345',
    timestamp: '2025-01-08T14:30:00Z',
    processingTime: '2.3s',
    modelVersion: 'BreastAI-v3.2.1',
    predictions: {
      primary: {
        classification: 'suspicious',
        confidence: 0.924,
        riskScore: 7.8
      },
      secondary: [
        { classification: 'malignant', confidence: 0.892 },
        { classification: 'benign', confidence: 0.076 },
        { classification: 'normal', confidence: 0.032 }
      ]
    },
    riskFactors: [
      { factor: 'Dense breast tissue', impact: 'high', score: 8.2 },
      { factor: 'Irregular mass borders', impact: 'high', score: 9.1 },
      { factor: 'Microcalcifications', impact: 'medium', score: 6.5 },
      { factor: 'Age factor (52 years)', impact: 'medium', score: 5.8 }
    ],
    similarCases: [
      { id: 'C-001', similarity: 0.94, outcome: 'malignant', verified: true },
      { id: 'C-002', similarity: 0.89, outcome: 'benign', verified: true },
      { id: 'C-003', similarity: 0.87, outcome: 'malignant', verified: true }
    ],
    qualityMetrics: {
      imageQuality: 0.95,
      positioning: 0.92,
      compression: 0.88,
      contrast: 0.91
    }
  };

  const getClassificationColor = (classification) => {
    switch (classification) {
      case 'malignant': case'suspicious':
        return 'text-error bg-error/10';
      case 'benign':
        return 'text-warning bg-warning/10';
      case 'normal':
        return 'text-success bg-success/10';
      default:
        return 'text-muted-foreground bg-muted';
    }
  };

  const getRiskLevelColor = (score) => {
    if (score >= 8) return 'text-error bg-error/10';
    if (score >= 6) return 'text-warning bg-warning/10';
    if (score >= 4) return 'text-accent bg-accent/10';
    return 'text-success bg-success/10';
  };

  const getImpactColor = (impact) => {
    switch (impact) {
      case 'high': return 'text-error';
      case 'medium': return 'text-warning';
      case 'low': return 'text-success';
      default: return 'text-muted-foreground';
    }
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp)?.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="h-full bg-card border border-border rounded-lg medical-shadow overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border bg-muted/30">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-heading font-semibold text-foreground">AI Analysis Results</h3>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-muted-foreground">Model: {mockAnalysisData?.modelVersion}</span>
            <div className="w-2 h-2 bg-success rounded-full" title="Analysis Complete"></div>
          </div>
        </div>
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Processed: {formatTimestamp(mockAnalysisData?.timestamp)}</span>
          <span>Time: {mockAnalysisData?.processingTime}</span>
        </div>
      </div>
      {/* Tabs */}
      <div className="flex border-b border-border">
        {[
          { id: 'prediction', label: 'Prediction', icon: 'Brain' },
          { id: 'risk', label: 'Risk Factors', icon: 'AlertTriangle' },
          { id: 'similar', label: 'Similar Cases', icon: 'Search' },
          { id: 'quality', label: 'Quality', icon: 'CheckCircle' }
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
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'prediction' && (
          <div className="space-y-6">
            {/* Primary Prediction */}
            <div className="space-y-4">
              <h4 className="font-heading font-medium text-foreground">Primary Classification</h4>
              <div className="p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getClassificationColor(mockAnalysisData?.predictions?.primary?.classification)}`}>
                    {mockAnalysisData?.predictions?.primary?.classification}
                  </span>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-foreground">
                      {Math.round(mockAnalysisData?.predictions?.primary?.confidence * 100)}%
                    </p>
                    <p className="text-sm text-muted-foreground">Confidence</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Risk Score</span>
                    <span className={`font-medium ${getRiskLevelColor(mockAnalysisData?.predictions?.primary?.riskScore)}`}>
                      {mockAnalysisData?.predictions?.primary?.riskScore}/10
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${mockAnalysisData?.predictions?.primary?.confidence * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Secondary Predictions */}
            <div className="space-y-4">
              <h4 className="font-heading font-medium text-foreground">Alternative Classifications</h4>
              <div className="space-y-2">
                {mockAnalysisData?.predictions?.secondary?.map((pred, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${getClassificationColor(pred?.classification)}`}>
                      {pred?.classification}
                    </span>
                    <div className="flex items-center space-x-3">
                      <div className="w-24 bg-muted rounded-full h-1.5">
                        <div 
                          className="bg-secondary h-1.5 rounded-full"
                          style={{ width: `${pred?.confidence * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium text-foreground min-w-[40px] text-right">
                        {Math.round(pred?.confidence * 100)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'risk' && (
          <div className="space-y-4">
            <h4 className="font-heading font-medium text-foreground">Risk Factor Analysis</h4>
            <div className="space-y-3">
              {mockAnalysisData?.riskFactors?.map((factor, index) => (
                <div key={index} className="p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="font-medium text-foreground">{factor?.factor}</h5>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${getImpactColor(factor?.impact)}`}>
                        {factor?.impact} impact
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskLevelColor(factor?.score)}`}>
                        {factor?.score}/10
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${
                        factor?.impact === 'high' ? 'bg-error' :
                        factor?.impact === 'medium' ? 'bg-warning' : 'bg-success'
                      }`}
                      style={{ width: `${(factor?.score / 10) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'similar' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-heading font-medium text-foreground">Similar Cases</h4>
              <Button variant="outline" size="sm" onClick={onCompareCase}>
                <Icon name="GitCompare" size={16} />
                Compare All
              </Button>
            </div>
            <div className="space-y-3">
              {mockAnalysisData?.similarCases?.map((case_item, index) => (
                <div key={index} className="p-4 bg-muted/50 rounded-lg hover:bg-muted/70 medical-hover cursor-pointer"
                     onClick={() => onViewDetails(case_item)}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <span className="font-medium text-foreground">Case {case_item?.id}</span>
                      {case_item?.verified && (
                        <Icon name="CheckCircle" size={16} className="text-success" />
                      )}
                    </div>
                    <span className="text-sm font-medium text-foreground">
                      {Math.round(case_item?.similarity * 100)}% similar
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${getClassificationColor(case_item?.outcome)}`}>
                      {case_item?.outcome}
                    </span>
                    <div className="w-24 bg-muted rounded-full h-1.5">
                      <div 
                        className="bg-accent h-1.5 rounded-full"
                        style={{ width: `${case_item?.similarity * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'quality' && (
          <div className="space-y-4">
            <h4 className="font-heading font-medium text-foreground">Image Quality Metrics</h4>
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(mockAnalysisData?.qualityMetrics)?.map(([metric, score]) => (
                <div key={metric} className="p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-foreground capitalize">{metric?.replace(/([A-Z])/g, ' $1')}</span>
                    <span className="text-sm font-medium text-foreground">
                      {Math.round(score * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${
                        score >= 0.9 ? 'bg-success' :
                        score >= 0.8 ? 'bg-warning' : 'bg-error'
                      }`}
                      style={{ width: `${score * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIAnalysisPanel;