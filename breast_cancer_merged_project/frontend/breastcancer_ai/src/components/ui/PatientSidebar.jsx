import React, { useState } from 'react';
import Icon from '../AppIcon';
import Button from './Button';

const PatientSidebar = ({ 
  isOpen = false, 
  onClose = () => {}, 
  patientData = null,
  onPatientSelect = () => {},
  onQuickAction = () => {}
}) => {
  const [activeTab, setActiveTab] = useState('current');

  const mockCurrentPatient = patientData || {
    id: 'P-12345',
    name: 'Maria Rodriguez',
    age: 52,
    mrn: 'MRN-789456',
    dob: '1971-03-15',
    phone: '(555) 123-4567',
    email: 'maria.rodriguez@email.com',
    lastVisit: '2025-01-08',
    riskLevel: 'moderate',
    scanHistory: [
      { date: '2025-01-08', type: 'Mammogram', result: 'Pending Analysis', status: 'processing' },
      { date: '2024-07-15', type: 'Mammogram', result: 'Normal', status: 'completed' },
      { date: '2023-07-20', type: 'Mammogram', result: 'Normal', status: 'completed' }
    ],
    alerts: [
      { type: 'reminder', message: 'Follow-up appointment due', priority: 'medium' },
      { type: 'info', message: 'Insurance verification needed', priority: 'low' }
    ]
  };

  const mockRecentPatients = [
    { id: 'P-12346', name: 'Jennifer Smith', age: 45, lastScan: '2025-01-07', status: 'completed' },
    { id: 'P-12347', name: 'Lisa Johnson', age: 58, lastScan: '2025-01-06', status: 'pending' },
    { id: 'P-12348', name: 'Sarah Davis', age: 41, lastScan: '2025-01-05', status: 'completed' }
  ];

  const getRiskLevelColor = (level) => {
    switch (level) {
      case 'high': return 'text-error bg-error/10';
      case 'moderate': return 'text-warning bg-warning/10';
      case 'low': return 'text-success bg-success/10';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-success bg-success/10';
      case 'processing': return 'text-accent bg-accent/10';
      case 'pending': return 'text-warning bg-warning/10';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const handleQuickAction = (action, data) => {
    onQuickAction(action, data);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className="lg:hidden fixed inset-0 bg-black/50 z-sidebar"
        onClick={onClose}
      />
      {/* Sidebar */}
      <div className={`
        fixed right-0 top-16 bottom-0 w-80 bg-card border-l border-border z-sidebar
        transform transition-transform duration-300 ease-in-out medical-shadow-lg
        ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        lg:translate-x-0
      `}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-heading font-semibold text-foreground">Patient Context</h2>
          <button
            onClick={onClose}
            className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg medical-hover"
          >
            <Icon name="X" size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border">
          <button
            onClick={() => setActiveTab('current')}
            className={`flex-1 px-4 py-3 text-sm font-medium medical-hover ${
              activeTab === 'current' ?'text-primary border-b-2 border-primary bg-primary/5' :'text-muted-foreground hover:text-foreground'
            }`}
          >
            Current Patient
          </button>
          <button
            onClick={() => setActiveTab('recent')}
            className={`flex-1 px-4 py-3 text-sm font-medium medical-hover ${
              activeTab === 'recent' ?'text-primary border-b-2 border-primary bg-primary/5' :'text-muted-foreground hover:text-foreground'
            }`}
          >
            Recent Patients
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'current' && (
            <div className="p-4 space-y-6">
              {/* Patient Info */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-heading font-semibold text-foreground">{mockCurrentPatient?.name}</h3>
                    <p className="text-sm text-muted-foreground">Age {mockCurrentPatient?.age} • {mockCurrentPatient?.mrn}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskLevelColor(mockCurrentPatient?.riskLevel)}`}>
                    {mockCurrentPatient?.riskLevel} risk
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">DOB</p>
                    <p className="font-medium text-foreground">{mockCurrentPatient?.dob}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Last Visit</p>
                    <p className="font-medium text-foreground">{mockCurrentPatient?.lastVisit}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-muted-foreground">Contact</p>
                    <p className="font-medium text-foreground">{mockCurrentPatient?.phone}</p>
                    <p className="text-sm text-muted-foreground">{mockCurrentPatient?.email}</p>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="space-y-3">
                <h4 className="font-heading font-medium text-foreground">Quick Actions</h4>
                <div className="space-y-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full justify-start"
                    iconName="Calendar"
                    iconPosition="left"
                    onClick={() => handleQuickAction('schedule', mockCurrentPatient)}
                  >
                    Schedule Follow-up
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full justify-start"
                    iconName="FileText"
                    iconPosition="left"
                    onClick={() => handleQuickAction('report', mockCurrentPatient)}
                  >
                    Generate Report
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full justify-start"
                    iconName="MessageSquare"
                    iconPosition="left"
                    onClick={() => handleQuickAction('message', mockCurrentPatient)}
                  >
                    Send Message
                  </Button>
                </div>
              </div>

              {/* Scan History */}
              <div className="space-y-3">
                <h4 className="font-heading font-medium text-foreground">Recent Scans</h4>
                <div className="space-y-3">
                  {mockCurrentPatient?.scanHistory?.map((scan, index) => (
                    <div key={index} className="p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-foreground">{scan?.type}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(scan?.status)}`}>
                          {scan?.status}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{scan?.date}</p>
                      <p className="text-sm text-foreground mt-1">{scan?.result}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Alerts */}
              {mockCurrentPatient?.alerts?.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-heading font-medium text-foreground">Alerts</h4>
                  <div className="space-y-2">
                    {mockCurrentPatient?.alerts?.map((alert, index) => (
                      <div key={index} className={`p-3 rounded-lg border-l-4 ${
                        alert?.priority === 'high' ? 'border-error bg-error/5' :
                        alert?.priority === 'medium'? 'border-warning bg-warning/5' : 'border-accent bg-accent/5'
                      }`}>
                        <div className="flex items-start space-x-2">
                          <Icon 
                            name={alert?.type === 'reminder' ? 'Clock' : 'Info'} 
                            size={16} 
                            className={
                              alert?.priority === 'high' ? 'text-error' :
                              alert?.priority === 'medium'? 'text-warning' : 'text-accent'
                            }
                          />
                          <p className="text-sm text-foreground">{alert?.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'recent' && (
            <div className="p-4 space-y-4">
              <div className="space-y-3">
                <h4 className="font-heading font-medium text-foreground">Recent Patients</h4>
                <div className="space-y-2">
                  {mockRecentPatients?.map((patient) => (
                    <button
                      key={patient?.id}
                      onClick={() => onPatientSelect(patient)}
                      className="w-full p-3 text-left bg-muted/50 hover:bg-muted rounded-lg medical-hover"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-foreground">{patient?.name}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(patient?.status)}`}>
                          {patient?.status}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">Age {patient?.age}</p>
                      <p className="text-sm text-muted-foreground">Last scan: {patient?.lastScan}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full"
                  iconName="Search"
                  iconPosition="left"
                >
                  Search All Patients
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default PatientSidebar;