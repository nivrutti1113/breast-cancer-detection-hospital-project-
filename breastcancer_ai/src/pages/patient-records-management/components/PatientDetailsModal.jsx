import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const PatientDetailsModal = ({ 
  isOpen = false,
  onClose = () => {},
  patient = null,
  onScheduleFollowup = () => {},
  onGenerateReport = () => {},
  onEditPatient = () => {}
}) => {
  const [activeTab, setActiveTab] = useState('overview');

  if (!isOpen || !patient) return null;

  const mockDetailedHistory = [
    {
      id: 1,
      date: '2025-01-08',
      type: 'Mammogram',
      result: 'Pending Analysis',
      confidence: null,
      status: 'processing',
      technician: 'Sarah Johnson',
      notes: 'Bilateral mammography performed. Images uploaded for AI analysis.',
      images: 4
    },
    {
      id: 2,
      date: '2024-07-15',
      type: 'Mammogram',
      result: 'Normal',
      confidence: 94,
      status: 'completed',
      technician: 'Michael Chen',
      notes: 'Routine screening mammography. No suspicious findings detected.',
      images: 4,
      reviewedBy: 'Dr. Sarah Smith'
    },
    {
      id: 3,
      date: '2023-07-20',
      type: 'Mammogram',
      result: 'Normal',
      confidence: 91,
      status: 'completed',
      technician: 'Lisa Davis',
      notes: 'Annual screening mammography. Breast tissue appears normal.',
      images: 4,
      reviewedBy: 'Dr. Emily Williams'
    },
    {
      id: 4,
      date: '2022-08-10',
      type: 'Mammogram',
      result: 'Benign',
      confidence: 87,
      status: 'completed',
      technician: 'Jennifer Wilson',
      notes: 'Small benign calcifications noted in left breast. Recommend follow-up in 6 months.',
      images: 4,
      reviewedBy: 'Dr. Michael Johnson',
      followUpDate: '2023-02-10'
    }
  ];

  const mockAppointments = [
    {
      id: 1,
      date: '2025-01-15',
      time: '10:30 AM',
      type: 'Follow-up Consultation',
      physician: 'Dr. Sarah Smith',
      status: 'scheduled',
      notes: 'Review AI analysis results'
    },
    {
      id: 2,
      date: '2025-02-08',
      time: '2:00 PM',
      type: 'Routine Screening',
      physician: 'Dr. Emily Williams',
      status: 'scheduled',
      notes: 'Annual mammogram screening'
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-success bg-success/10';
      case 'processing': return 'text-accent bg-accent/10';
      case 'pending': return 'text-warning bg-warning/10';
      case 'scheduled': return 'text-primary bg-primary/10';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString)?.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    return timeString;
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-modal flex items-center justify-center p-4">
      <div className="bg-card rounded-lg border border-border medical-shadow-lg w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
              <span className="text-lg font-medium text-primary-foreground">
                {patient?.name?.split(' ')?.map(n => n?.[0])?.join('')}
              </span>
            </div>
            <div>
              <h2 className="text-xl font-heading font-semibold text-foreground">{patient?.name}</h2>
              <p className="text-muted-foreground">
                {patient?.patientId} • Age {patient?.age} • {patient?.mrn}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              iconName="Edit"
              iconPosition="left"
              onClick={() => onEditPatient(patient)}
            >
              Edit
            </Button>
            <button
              onClick={onClose}
              className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg medical-hover"
            >
              <Icon name="X" size={20} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-6 py-3 text-sm font-medium medical-hover ${
              activeTab === 'overview' ?'text-primary border-b-2 border-primary bg-primary/5' :'text-muted-foreground hover:text-foreground'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-6 py-3 text-sm font-medium medical-hover ${
              activeTab === 'history' ?'text-primary border-b-2 border-primary bg-primary/5' :'text-muted-foreground hover:text-foreground'
            }`}
          >
            Scan History
          </button>
          <button
            onClick={() => setActiveTab('appointments')}
            className={`px-6 py-3 text-sm font-medium medical-hover ${
              activeTab === 'appointments' ?'text-primary border-b-2 border-primary bg-primary/5' :'text-muted-foreground hover:text-foreground'
            }`}
          >
            Appointments
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Patient Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-heading font-semibold text-foreground">Patient Information</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Date of Birth:</span>
                      <span className="text-foreground font-medium">March 15, 1971</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Phone:</span>
                      <span className="text-foreground font-medium">(555) 123-4567</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Email:</span>
                      <span className="text-foreground font-medium">maria.rodriguez@email.com</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Insurance:</span>
                      <span className="text-foreground font-medium">Blue Cross Blue Shield</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Emergency Contact:</span>
                      <span className="text-foreground font-medium">Carlos Rodriguez (Spouse)</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-heading font-semibold text-foreground">Medical Summary</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Risk Level:</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        patient?.riskLevel === 'high' ? 'text-error bg-error/10' :
                        patient?.riskLevel === 'moderate'? 'text-warning bg-warning/10' : 'text-success bg-success/10'
                      }`}>
                        {patient?.riskLevel}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Last Scan:</span>
                      <span className="text-foreground font-medium">{formatDate(patient?.lastScanDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Recent Result:</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        patient?.recentResult === 'malignant' ? 'text-error bg-error/10' :
                        patient?.recentResult === 'benign' ? 'text-warning bg-warning/10' :
                        patient?.recentResult === 'normal'? 'text-success bg-success/10' : 'text-accent bg-accent/10'
                      }`}>
                        {patient?.recentResult}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Primary Physician:</span>
                      <span className="text-foreground font-medium">Dr. Sarah Smith</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Scans:</span>
                      <span className="text-foreground font-medium">12</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="border-t border-border pt-6">
                <h3 className="text-lg font-heading font-semibold text-foreground mb-4">Quick Actions</h3>
                <div className="flex flex-wrap gap-3">
                  <Button
                    variant="default"
                    iconName="Calendar"
                    iconPosition="left"
                    onClick={() => onScheduleFollowup(patient)}
                  >
                    Schedule Follow-up
                  </Button>
                  <Button
                    variant="outline"
                    iconName="FileText"
                    iconPosition="left"
                    onClick={() => onGenerateReport(patient)}
                  >
                    Generate Report
                  </Button>
                  <Button
                    variant="outline"
                    iconName="MessageSquare"
                    iconPosition="left"
                  >
                    Send Message
                  </Button>
                  <Button
                    variant="outline"
                    iconName="Phone"
                    iconPosition="left"
                  >
                    Call Patient
                  </Button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-4">
              <h3 className="text-lg font-heading font-semibold text-foreground">Complete Scan History</h3>
              <div className="space-y-4">
                {mockDetailedHistory?.map((scan) => (
                  <div key={scan?.id} className="bg-muted/30 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-medium text-foreground">{scan?.type}</h4>
                        <p className="text-sm text-muted-foreground">{formatDate(scan?.date)}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(scan?.status)}`}>
                        {scan?.result}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                      <div>
                        <p className="text-xs text-muted-foreground">Technician</p>
                        <p className="text-sm text-foreground">{scan?.technician}</p>
                      </div>
                      {scan?.reviewedBy && (
                        <div>
                          <p className="text-xs text-muted-foreground">Reviewed By</p>
                          <p className="text-sm text-foreground">{scan?.reviewedBy}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-xs text-muted-foreground">Images</p>
                        <p className="text-sm text-foreground">{scan?.images} images</p>
                      </div>
                      {scan?.confidence && (
                        <div>
                          <p className="text-xs text-muted-foreground">AI Confidence</p>
                          <p className="text-sm text-foreground">{scan?.confidence}%</p>
                        </div>
                      )}
                    </div>
                    
                    <p className="text-sm text-muted-foreground">{scan?.notes}</p>
                    
                    {scan?.followUpDate && (
                      <div className="mt-2 p-2 bg-warning/10 rounded border-l-4 border-warning">
                        <p className="text-xs text-warning">Follow-up scheduled: {formatDate(scan?.followUpDate)}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'appointments' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-heading font-semibold text-foreground">Upcoming Appointments</h3>
                <Button
                  variant="outline"
                  size="sm"
                  iconName="Plus"
                  iconPosition="left"
                  onClick={() => onScheduleFollowup(patient)}
                >
                  Schedule New
                </Button>
              </div>
              
              <div className="space-y-3">
                {mockAppointments?.map((appointment) => (
                  <div key={appointment?.id} className="bg-muted/30 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-medium text-foreground">{appointment?.type}</h4>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(appointment?.date)} at {formatTime(appointment?.time)}
                        </p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment?.status)}`}>
                        {appointment?.status}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2">
                      <div>
                        <p className="text-xs text-muted-foreground">Physician</p>
                        <p className="text-sm text-foreground">{appointment?.physician}</p>
                      </div>
                    </div>
                    
                    <p className="text-sm text-muted-foreground">{appointment?.notes}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientDetailsModal;