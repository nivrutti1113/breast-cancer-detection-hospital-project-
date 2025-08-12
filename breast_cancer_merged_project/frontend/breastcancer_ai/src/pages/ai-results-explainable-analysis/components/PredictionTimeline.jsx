import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const PredictionTimeline = ({ 
  timelineData = null, 
  onTimelineItemClick = () => {},
  onTrendAnalysis = () => {}
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState('6months');
  const [viewMode, setViewMode] = useState('timeline');

  const mockTimelineData = timelineData || {
    patientId: 'P-12345',
    totalScans: 8,
    timeRange: '2022-2025',
    predictions: [
      {
        id: 'PRED-008',
        date: '2025-01-08',
        scanType: 'Mammogram - MLO',
        classification: 'suspicious',
        confidence: 0.924,
        riskScore: 7.8,
        status: 'current',
        changes: ['New irregular mass detected', 'Increased density in upper quadrant'],
        radiologist: 'Dr. Sarah Johnson'
      },
      {
        id: 'PRED-007',
        date: '2024-07-15',
        scanType: 'Mammogram - CC',
        classification: 'normal',
        confidence: 0.891,
        riskScore: 2.1,
        status: 'completed',
        changes: ['Stable findings', 'No significant changes'],
        radiologist: 'Dr. Michael Chen'
      },
      {
        id: 'PRED-006',
        date: '2024-01-20',
        scanType: 'Mammogram - MLO',
        classification: 'benign',
        confidence: 0.756,
        riskScore: 3.4,
        status: 'completed',
        changes: ['Small benign calcifications noted', 'Stable breast density'],
        radiologist: 'Dr. Sarah Johnson'
      },
      {
        id: 'PRED-005',
        date: '2023-07-10',
        scanType: 'Mammogram - CC',
        classification: 'normal',
        confidence: 0.923,
        riskScore: 1.8,
        status: 'completed',
        changes: ['Normal breast tissue', 'No abnormalities detected'],
        radiologist: 'Dr. Emily Rodriguez'
      },
      {
        id: 'PRED-004',
        date: '2023-01-15',
        scanType: 'Mammogram - MLO',
        classification: 'normal',
        confidence: 0.887,
        riskScore: 2.0,
        status: 'completed',
        changes: ['Stable findings', 'Routine screening results'],
        radiologist: 'Dr. Michael Chen'
      }
    ],
    trends: {
      riskProgression: [
        { date: '2023-01-15', score: 2.0 },
        { date: '2023-07-10', score: 1.8 },
        { date: '2024-01-20', score: 3.4 },
        { date: '2024-07-15', score: 2.1 },
        { date: '2025-01-08', score: 7.8 }
      ],
      confidenceTrend: 0.924,
      averageInterval: '6.2 months'
    }
  };

  const getClassificationColor = (classification) => {
    switch (classification) {
      case 'malignant': case'suspicious':
        return 'text-error bg-error/10 border-error/20';
      case 'benign':
        return 'text-warning bg-warning/10 border-warning/20';
      case 'normal':
        return 'text-success bg-success/10 border-success/20';
      default:
        return 'text-muted-foreground bg-muted border-border';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'current': return 'Clock';
      case 'completed': return 'CheckCircle';
      case 'pending': return 'AlertCircle';
      default: return 'Circle';
    }
  };

  const getRiskTrendColor = (current, previous) => {
    if (current > previous + 1) return 'text-error';
    if (current > previous) return 'text-warning';
    if (current < previous - 1) return 'text-success';
    return 'text-muted-foreground';
  };

  const formatDate = (dateString) => {
    return new Date(dateString)?.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getFilteredPredictions = () => {
    const now = new Date();
    const cutoffDate = new Date();
    
    switch (selectedPeriod) {
      case '3months':
        cutoffDate?.setMonth(now?.getMonth() - 3);
        break;
      case '6months':
        cutoffDate?.setMonth(now?.getMonth() - 6);
        break;
      case '1year':
        cutoffDate?.setFullYear(now?.getFullYear() - 1);
        break;
      case 'all':
        return mockTimelineData?.predictions;
      default:
        cutoffDate?.setMonth(now?.getMonth() - 6);
    }
    
    return mockTimelineData?.predictions?.filter(pred => new Date(pred.date) >= cutoffDate);
  };

  const filteredPredictions = getFilteredPredictions();

  return (
    <div className="bg-card border border-border rounded-lg medical-shadow">
      {/* Header */}
      <div className="p-4 border-b border-border bg-muted/30">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-heading font-semibold text-foreground">Prediction Timeline</h3>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">
              {mockTimelineData?.totalScans} total scans
            </span>
            <Button variant="outline" size="sm" onClick={onTrendAnalysis}>
              <Icon name="TrendingUp" size={16} />
              Analyze Trends
            </Button>
          </div>
        </div>
        
        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">Period:</span>
            <div className="flex space-x-1">
              {[
                { value: '3months', label: '3M' },
                { value: '6months', label: '6M' },
                { value: '1year', label: '1Y' },
                { value: 'all', label: 'All' }
              ]?.map((period) => (
                <button
                  key={period?.value}
                  onClick={() => setSelectedPeriod(period?.value)}
                  className={`px-3 py-1 text-xs font-medium rounded-lg medical-hover ${
                    selectedPeriod === period?.value
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {period?.label}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex items-center space-x-1">
            <button
              onClick={() => setViewMode('timeline')}
              className={`p-2 rounded-lg medical-hover ${
                viewMode === 'timeline' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon name="List" size={16} />
            </button>
            <button
              onClick={() => setViewMode('chart')}
              className={`p-2 rounded-lg medical-hover ${
                viewMode === 'chart' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon name="BarChart3" size={16} />
            </button>
          </div>
        </div>
      </div>
      {/* Content */}
      <div className="p-4">
        {viewMode === 'timeline' ? (
          <div className="space-y-4">
            {filteredPredictions?.map((prediction, index) => (
              <div
                key={prediction?.id}
                className="relative flex items-start space-x-4 p-4 bg-muted/30 rounded-lg hover:bg-muted/50 medical-hover cursor-pointer"
                onClick={() => onTimelineItemClick(prediction)}
              >
                {/* Timeline Line */}
                {index < filteredPredictions?.length - 1 && (
                  <div className="absolute left-6 top-12 w-0.5 h-16 bg-border"></div>
                )}
                
                {/* Status Icon */}
                <div className={`p-2 rounded-full ${
                  prediction?.status === 'current' ? 'bg-primary text-primary-foreground' :
                  prediction?.status === 'completed' ? 'bg-success text-success-foreground' :
                  'bg-muted text-muted-foreground'
                }`}>
                  <Icon name={getStatusIcon(prediction?.status)} size={16} />
                </div>
                
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <span className="font-medium text-foreground">{formatDate(prediction?.date)}</span>
                      <span className="text-sm text-muted-foreground">{prediction?.scanType}</span>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${getClassificationColor(prediction?.classification)}`}>
                      {prediction?.classification}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                    <div>
                      <span className="text-muted-foreground">Confidence: </span>
                      <span className="font-medium text-foreground">{Math.round(prediction?.confidence * 100)}%</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Risk Score: </span>
                      <span className={`font-medium ${
                        index > 0 ? getRiskTrendColor(prediction?.riskScore, filteredPredictions?.[index + 1]?.riskScore || 0) : 'text-foreground'
                      }`}>
                        {prediction?.riskScore}/10
                        {index > 0 && (
                          <Icon 
                            name={prediction?.riskScore > (filteredPredictions?.[index + 1]?.riskScore || 0) ? "TrendingUp" : "TrendingDown"} 
                            size={12} 
                            className="inline ml-1" 
                          />
                        )}
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    {prediction?.changes?.map((change, changeIndex) => (
                      <div key={changeIndex} className="flex items-start space-x-2 text-sm">
                        <Icon name="ArrowRight" size={12} className="text-muted-foreground mt-0.5" />
                        <span className="text-foreground">{change}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-2 text-xs text-muted-foreground">
                    Reviewed by {prediction?.radiologist}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Risk Score Trend Chart */}
            <div className="p-4 bg-muted/30 rounded-lg">
              <h4 className="font-heading font-medium text-foreground mb-4">Risk Score Progression</h4>
              <div className="relative h-32">
                <svg className="w-full h-full" viewBox="0 0 400 120">
                  {/* Grid lines */}
                  {[0, 2, 4, 6, 8, 10]?.map((value) => (
                    <g key={value}>
                      <line
                        x1="40"
                        y1={100 - (value * 8)}
                        x2="380"
                        y2={100 - (value * 8)}
                        stroke="currentColor"
                        strokeOpacity="0.1"
                        strokeWidth="1"
                      />
                      <text
                        x="35"
                        y={105 - (value * 8)}
                        fontSize="10"
                        fill="currentColor"
                        opacity="0.6"
                        textAnchor="end"
                      >
                        {value}
                      </text>
                    </g>
                  ))}
                  
                  {/* Trend line */}
                  <polyline
                    points={mockTimelineData?.trends?.riskProgression?.map((point, index) => 
                      `${50 + (index * 70)},${100 - (point?.score * 8)}`
                    )?.join(' ')}
                    fill="none"
                    stroke="rgb(59, 130, 246)"
                    strokeWidth="2"
                  />
                  
                  {/* Data points */}
                  {mockTimelineData?.trends?.riskProgression?.map((point, index) => (
                    <circle
                      key={index}
                      cx={50 + (index * 70)}
                      cy={100 - (point?.score * 8)}
                      r="4"
                      fill="rgb(59, 130, 246)"
                    />
                  ))}
                </svg>
              </div>
            </div>
            
            {/* Summary Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 bg-muted/30 rounded-lg text-center">
                <div className="text-2xl font-bold text-foreground">{mockTimelineData?.trends?.averageInterval}</div>
                <div className="text-sm text-muted-foreground">Avg Interval</div>
              </div>
              <div className="p-4 bg-muted/30 rounded-lg text-center">
                <div className="text-2xl font-bold text-foreground">{Math.round(mockTimelineData?.trends?.confidenceTrend * 100)}%</div>
                <div className="text-sm text-muted-foreground">Latest Confidence</div>
              </div>
              <div className="p-4 bg-muted/30 rounded-lg text-center">
                <div className="text-2xl font-bold text-foreground">{filteredPredictions?.length}</div>
                <div className="text-sm text-muted-foreground">Scans in Period</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PredictionTimeline;