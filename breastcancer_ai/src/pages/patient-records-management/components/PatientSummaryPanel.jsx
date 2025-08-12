import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const PatientSummaryPanel = ({ 
  selectedPatient = null,
  summaryStats = {},
  onScheduleFollowup = () => {},
  onGenerateReport = () => {},
  onViewTimeline = () => {}
}) => {
  const [activeTab, setActiveTab] = useState('overview');

  const mockSummaryStats = {
    totalPatients: 1247,
    newThisMonth: 89,
    highRiskPatients: 156,
    pendingReviews: 23,
    riskDistribution: [
      { name: 'Low Risk', value: 687, color: '#059669' },
      { name: 'Moderate Risk', value: 404, color: '#D97706' },
      { name: 'High Risk', value: 156, color: '#DC2626' }
    ],
    monthlyScans: [
      { month: 'Jul', scans: 145 },
      { month: 'Aug', scans: 167 },
      { month: 'Sep', scans: 189 },
      { month: 'Oct', scans: 156 },
      { month: 'Nov', scans: 178 },
      { month: 'Dec', scans: 203 },
      { month: 'Jan', scans: 234 }
    ]
  };

  const stats = { ...mockSummaryStats, ...summaryStats };

  const mockPatientHistory = selectedPatient ? [
    { date: '2025-01-08', type: 'Mammogram', result: 'Pending Analysis', confidence: null, status: 'processing' },
    { date: '2024-07-15', type: 'Mammogram', result: 'Normal', confidence: 94, status: 'completed' },
    { date: '2023-07-20', type: 'Mammogram', result: 'Normal', confidence: 91, status: 'completed' },
    { date: '2022-08-10', type: 'Mammogram', result: 'Benign', confidence: 87, status: 'completed' }
  ] : [];

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-success bg-success/10';
      case 'processing': return 'text-accent bg-accent/10';
      case 'pending': return 'text-warning bg-warning/10';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString)?.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Summary Statistics */}
      <div className="bg-card rounded-lg border border-border medical-shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-heading font-semibold text-foreground">Patient Overview</h3>
          <Icon name="BarChart3" size={20} className="text-primary" />
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="text-center p-4 bg-primary/5 rounded-lg">
            <p className="text-2xl font-heading font-bold text-primary">{stats?.totalPatients?.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">Total Patients</p>
          </div>
          <div className="text-center p-4 bg-success/5 rounded-lg">
            <p className="text-2xl font-heading font-bold text-success">+{stats?.newThisMonth}</p>
            <p className="text-sm text-muted-foreground">New This Month</p>
          </div>
          <div className="text-center p-4 bg-warning/5 rounded-lg">
            <p className="text-2xl font-heading font-bold text-warning">{stats?.highRiskPatients}</p>
            <p className="text-sm text-muted-foreground">High Risk</p>
          </div>
          <div className="text-center p-4 bg-accent/5 rounded-lg">
            <p className="text-2xl font-heading font-bold text-accent">{stats?.pendingReviews}</p>
            <p className="text-sm text-muted-foreground">Pending Reviews</p>
          </div>
        </div>

        {/* Risk Distribution Chart */}
        <div className="h-48 mb-4">
          <h4 className="text-sm font-medium text-foreground mb-3">Risk Distribution</h4>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={stats?.riskDistribution}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={70}
                paddingAngle={2}
                dataKey="value"
              >
                {stats?.riskDistribution?.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry?.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [value, 'Patients']} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3">
          {stats?.riskDistribution?.map((item, index) => (
            <div key={index} className="flex items-center space-x-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: item?.color }}
              />
              <span className="text-xs text-muted-foreground">{item?.name}</span>
            </div>
          ))}
        </div>
      </div>
      {/* Monthly Scans Trend */}
      <div className="bg-card rounded-lg border border-border medical-shadow p-6">
        <h4 className="text-lg font-heading font-semibold text-foreground mb-4">Monthly Scan Volume</h4>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats?.monthlyScans}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis 
                dataKey="month" 
                stroke="var(--color-muted-foreground)"
                fontSize={12}
              />
              <YAxis 
                stroke="var(--color-muted-foreground)"
                fontSize={12}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'var(--color-popover)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="scans" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      {/* Selected Patient Details */}
      {selectedPatient && (
        <div className="bg-card rounded-lg border border-border medical-shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-heading font-semibold text-foreground">Patient Details</h3>
            <Button
              variant="ghost"
              size="sm"
              iconName="X"
              onClick={() => {}}
            />
          </div>

          {/* Patient Info */}
          <div className="mb-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                <span className="text-lg font-medium text-primary-foreground">
                  {selectedPatient?.name?.split(' ')?.map(n => n?.[0])?.join('')}
                </span>
              </div>
              <div>
                <h4 className="font-heading font-semibold text-foreground">{selectedPatient?.name}</h4>
                <p className="text-sm text-muted-foreground">
                  Age {selectedPatient?.age} • {selectedPatient?.patientId}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">MRN</p>
                <p className="font-medium text-foreground">{selectedPatient?.mrn}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Last Scan</p>
                <p className="font-medium text-foreground">{formatDate(selectedPatient?.lastScanDate)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Risk Level</p>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  selectedPatient?.riskLevel === 'high' ? 'text-error bg-error/10' :
                  selectedPatient?.riskLevel === 'moderate'? 'text-warning bg-warning/10' : 'text-success bg-success/10'
                }`}>
                  {selectedPatient?.riskLevel}
                </span>
              </div>
              <div>
                <p className="text-muted-foreground">Recent Result</p>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  selectedPatient?.recentResult === 'malignant' ? 'text-error bg-error/10' :
                  selectedPatient?.recentResult === 'benign' ? 'text-warning bg-warning/10' :
                  selectedPatient?.recentResult === 'normal'? 'text-success bg-success/10' : 'text-accent bg-accent/10'
                }`}>
                  {selectedPatient?.recentResult}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-2 mb-6">
            <h5 className="font-medium text-foreground">Quick Actions</h5>
            <div className="grid grid-cols-1 gap-2">
              <Button
                variant="outline"
                size="sm"
                iconName="Calendar"
                iconPosition="left"
                onClick={() => onScheduleFollowup(selectedPatient)}
                className="justify-start"
              >
                Schedule Follow-up
              </Button>
              <Button
                variant="outline"
                size="sm"
                iconName="FileText"
                iconPosition="left"
                onClick={() => onGenerateReport(selectedPatient)}
                className="justify-start"
              >
                Generate Report
              </Button>
              <Button
                variant="outline"
                size="sm"
                iconName="Clock"
                iconPosition="left"
                onClick={() => onViewTimeline(selectedPatient)}
                className="justify-start"
              >
                View Timeline
              </Button>
            </div>
          </div>

          {/* Scan History */}
          <div>
            <h5 className="font-medium text-foreground mb-3">Recent Scan History</h5>
            <div className="space-y-3">
              {mockPatientHistory?.slice(0, 4)?.map((scan, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-foreground">{scan?.type}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(scan?.date)}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(scan?.status)}`}>
                      {scan?.result}
                    </span>
                    {scan?.confidence && (
                      <p className="text-xs text-muted-foreground mt-1">{scan?.confidence}% confidence</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientSummaryPanel;