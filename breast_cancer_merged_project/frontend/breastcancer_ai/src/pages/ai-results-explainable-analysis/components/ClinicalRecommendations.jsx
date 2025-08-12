import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ClinicalRecommendations = ({ 
  recommendationData = null, 
  onActionTaken = () => {},
  onConsultationRequest = () => {},
  onReportGenerate = () => {}
}) => {
  const [expandedRecommendation, setExpandedRecommendation] = useState(null);
  const [actionStatus, setActionStatus] = useState({});

  const mockRecommendationData = recommendationData || {
    urgencyLevel: 'high',
    primaryRecommendation: {
      action: 'Immediate Biopsy',
      reasoning: `Based on the AI analysis showing 92.4% confidence for suspicious findings with irregular mass borders and microcalcifications, immediate tissue sampling is recommended to confirm diagnosis.`,
      timeframe: 'Within 48 hours',
      priority: 'urgent'
    },
    followUpActions: [
      {
        id: 1,
        action: 'Schedule Core Needle Biopsy',
        description: 'Image-guided core needle biopsy of the suspicious region',
        timeframe: '24-48 hours',
        priority: 'urgent',
        department: 'Interventional Radiology',
        estimated_duration: '45 minutes'
      },
      {
        id: 2,
        action: 'Patient Consultation',
        description: 'Discuss findings and next steps with patient',
        timeframe: 'Before biopsy',
        priority: 'high',
        department: 'Oncology',
        estimated_duration: '30 minutes'
      },
      {
        id: 3,
        action: 'Additional Imaging',
        description: 'Consider MRI for better tissue characterization',
        timeframe: '1-2 weeks',
        priority: 'medium',
        department: 'Radiology',
        estimated_duration: '60 minutes'
      }
    ],
    consultationSuggestions: [
      {
        specialty: 'Breast Surgeon',
        reason: 'Surgical evaluation and treatment planning',
        urgency: 'high'
      },
      {
        specialty: 'Medical Oncologist',
        reason: 'Treatment protocol discussion',
        urgency: 'medium'
      },
      {
        specialty: 'Pathologist',
        reason: 'Tissue analysis coordination',
        urgency: 'high'
      }
    ],
    clinicalNotes: [
      'Patient has family history of breast cancer (mother, age 58)',
      'Previous mammograms showed increasing breast density',
      'Patient reported recent breast tenderness in affected area'
    ],
    riskMitigation: [
      'Ensure patient understands the urgency of follow-up',
      'Coordinate with patient navigator for scheduling',
      'Provide emotional support resources'
    ]
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'urgent': return 'text-error bg-error/10 border-error/20';
      case 'high': return 'text-warning bg-warning/10 border-warning/20';
      case 'medium': return 'text-accent bg-accent/10 border-accent/20';
      case 'low': return 'text-success bg-success/10 border-success/20';
      default: return 'text-muted-foreground bg-muted border-border';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'urgent': return 'AlertTriangle';
      case 'high': return 'Clock';
      case 'medium': return 'Calendar';
      case 'low': return 'CheckCircle';
      default: return 'Info';
    }
  };

  const handleActionComplete = (actionId) => {
    setActionStatus(prev => ({
      ...prev,
      [actionId]: 'completed'
    }));
    onActionTaken(actionId);
  };

  const handleExpandRecommendation = (id) => {
    setExpandedRecommendation(expandedRecommendation === id ? null : id);
  };

  return (
    <div className="h-full bg-card border border-border rounded-lg medical-shadow overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border bg-muted/30">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-heading font-semibold text-foreground">Clinical Recommendations</h3>
          <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getUrgencyColor(mockRecommendationData?.urgencyLevel)}`}>
            {mockRecommendationData?.urgencyLevel} Priority
          </span>
        </div>
        <p className="text-sm text-muted-foreground">AI-generated clinical guidance based on analysis results</p>
      </div>
      <div className="flex-1 overflow-y-auto">
        {/* Primary Recommendation */}
        <div className="p-4 border-b border-border">
          <div className="flex items-start space-x-3 mb-3">
            <div className="p-2 bg-error/10 rounded-lg">
              <Icon name="AlertTriangle" size={20} className="text-error" />
            </div>
            <div className="flex-1">
              <h4 className="font-heading font-semibold text-foreground mb-1">
                {mockRecommendationData?.primaryRecommendation?.action}
              </h4>
              <p className="text-sm text-muted-foreground mb-2">
                {mockRecommendationData?.primaryRecommendation?.timeframe}
              </p>
              <p className="text-sm text-foreground leading-relaxed">
                {mockRecommendationData?.primaryRecommendation?.reasoning}
              </p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button variant="default" size="sm" onClick={() => handleActionComplete('primary')}>
              <Icon name="CheckCircle" size={16} />
              Mark as Scheduled
            </Button>
            <Button variant="outline" size="sm" onClick={onReportGenerate}>
              <Icon name="FileText" size={16} />
              Generate Report
            </Button>
          </div>
        </div>

        {/* Follow-up Actions */}
        <div className="p-4 border-b border-border">
          <h4 className="font-heading font-medium text-foreground mb-4">Follow-up Actions</h4>
          <div className="space-y-3">
            {mockRecommendationData?.followUpActions?.map((action) => (
              <div key={action?.id} className={`p-3 rounded-lg border ${getUrgencyColor(action?.priority)}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Icon name={getPriorityIcon(action?.priority)} size={16} />
                    <span className="font-medium text-foreground">{action?.action}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-muted-foreground">{action?.timeframe}</span>
                    {actionStatus?.[action?.id] === 'completed' ? (
                      <Icon name="CheckCircle" size={16} className="text-success" />
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleExpandRecommendation(action?.id)}
                      >
                        <Icon name={expandedRecommendation === action?.id ? "ChevronUp" : "ChevronDown"} size={16} />
                      </Button>
                    )}
                  </div>
                </div>
                
                {expandedRecommendation === action?.id && (
                  <div className="mt-3 pt-3 border-t border-border/50">
                    <p className="text-sm text-foreground mb-3">{action?.description}</p>
                    <div className="grid grid-cols-2 gap-3 text-xs text-muted-foreground mb-3">
                      <div>
                        <span className="font-medium">Department:</span> {action?.department}
                      </div>
                      <div>
                        <span className="font-medium">Duration:</span> {action?.estimated_duration}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleActionComplete(action?.id)}>
                        <Icon name="Calendar" size={16} />
                        Schedule
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Icon name="MessageSquare" size={16} />
                        Add Note
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Consultation Suggestions */}
        <div className="p-4 border-b border-border">
          <h4 className="font-heading font-medium text-foreground mb-4">Recommended Consultations</h4>
          <div className="space-y-3">
            {mockRecommendationData?.consultationSuggestions?.map((consultation, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div>
                  <span className="font-medium text-foreground">{consultation?.specialty}</span>
                  <p className="text-sm text-muted-foreground">{consultation?.reason}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getUrgencyColor(consultation?.urgency)}`}>
                    {consultation?.urgency}
                  </span>
                  <Button variant="outline" size="sm" onClick={() => onConsultationRequest(consultation)}>
                    <Icon name="UserPlus" size={16} />
                    Request
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Clinical Notes */}
        <div className="p-4 border-b border-border">
          <h4 className="font-heading font-medium text-foreground mb-3">Clinical Notes</h4>
          <div className="space-y-2">
            {mockRecommendationData?.clinicalNotes?.map((note, index) => (
              <div key={index} className="flex items-start space-x-2 text-sm">
                <Icon name="FileText" size={14} className="text-muted-foreground mt-0.5" />
                <span className="text-foreground">{note}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Risk Mitigation */}
        <div className="p-4">
          <h4 className="font-heading font-medium text-foreground mb-3">Risk Mitigation</h4>
          <div className="space-y-2">
            {mockRecommendationData?.riskMitigation?.map((item, index) => (
              <div key={index} className="flex items-start space-x-2 text-sm">
                <Icon name="Shield" size={14} className="text-accent mt-0.5" />
                <span className="text-foreground">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClinicalRecommendations;