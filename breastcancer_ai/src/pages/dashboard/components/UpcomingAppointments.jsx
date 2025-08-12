import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const UpcomingAppointments = ({ appointments = [] }) => {
  const mockAppointments = appointments?.length > 0 ? appointments : [
    {
      id: 1,
      patientName: 'Maria Rodriguez',
      patientId: 'P-12345',
      time: '09:30 AM',
      date: '2025-01-11',
      type: 'Follow-up Consultation',
      status: 'confirmed',
      priority: 'normal'
    },
    {
      id: 2,
      patientName: 'Jennifer Smith',
      patientId: 'P-12346',
      time: '11:00 AM',
      date: '2025-01-11',
      type: 'Mammogram Review',
      status: 'pending',
      priority: 'high'
    },
    {
      id: 3,
      patientName: 'Lisa Johnson',
      patientId: 'P-12347',
      time: '02:15 PM',
      date: '2025-01-11',
      type: 'Initial Screening',
      status: 'confirmed',
      priority: 'normal'
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'text-success bg-success/10';
      case 'pending':
        return 'text-warning bg-warning/10';
      case 'cancelled':
        return 'text-error bg-error/10';
      default:
        return 'text-muted-foreground bg-muted';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'border-l-error';
      case 'medium':
        return 'border-l-warning';
      default:
        return 'border-l-accent';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow?.setDate(tomorrow?.getDate() + 1);

    if (date?.toDateString() === today?.toDateString()) {
      return 'Today';
    } else if (date?.toDateString() === tomorrow?.toDateString()) {
      return 'Tomorrow';
    } else {
      return date?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg medical-shadow">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-heading font-semibold text-foreground">Upcoming Appointments</h3>
            <p className="text-sm text-muted-foreground">Today's scheduled consultations</p>
          </div>
          <Button variant="ghost" size="sm" iconName="Calendar" iconPosition="left">
            View All
          </Button>
        </div>
      </div>
      <div className="max-h-80 overflow-y-auto">
        {mockAppointments?.length === 0 ? (
          <div className="p-8 text-center">
            <Icon name="Calendar" size={48} className="text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No appointments scheduled</p>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {mockAppointments?.map((appointment) => (
              <div
                key={appointment?.id}
                className={`p-4 border-l-4 bg-muted/20 rounded-lg hover:bg-muted/40 medical-transition ${getPriorityColor(appointment?.priority)}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-medium text-foreground">{appointment?.patientName}</h4>
                    <span className="text-xs text-muted-foreground">({appointment?.patientId})</span>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment?.status)}`}>
                    {appointment?.status}
                  </span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1 text-muted-foreground">
                      <Icon name="Clock" size={14} />
                      <span>{appointment?.time}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-muted-foreground">
                      <Icon name="Calendar" size={14} />
                      <span>{formatDate(appointment?.date)}</span>
                    </div>
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground mt-2">{appointment?.type}</p>
                
                <div className="flex items-center space-x-2 mt-3">
                  <Button variant="ghost" size="xs" iconName="Phone" iconPosition="left">
                    Call
                  </Button>
                  <Button variant="ghost" size="xs" iconName="MessageSquare" iconPosition="left">
                    Message
                  </Button>
                  <Button variant="ghost" size="xs" iconName="FileText" iconPosition="left">
                    Notes
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UpcomingAppointments;