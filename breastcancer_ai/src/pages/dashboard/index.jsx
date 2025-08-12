import React, { useState, useEffect } from 'react';
import Header from '../../components/ui/Header';
import PatientSidebar from '../../components/ui/PatientSidebar';
import MetricsCard from './components/MetricsCard';
import ActivityFeed from './components/ActivityFeed';
import QuickActions from './components/QuickActions';
import PatientSearch from './components/PatientSearch';
import UpcomingAppointments from './components/UpcomingAppointments';
import AnalyticsChart from './components/AnalyticsChart';
import SystemNotifications from './components/SystemNotifications';

const Dashboard = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Mock data for metrics
  const metricsData = [
    {
      title: 'Daily Predictions',
      value: '47',
      change: '+12%',
      changeType: 'positive',
      icon: 'Brain',
      color: 'primary'
    },
    {
      title: 'Accuracy Rate',
      value: '98.3%',
      change: '+0.2%',
      changeType: 'positive',
      icon: 'Target',
      color: 'success'
    },
    {
      title: 'Pending Reviews',
      value: '8',
      change: '-3',
      changeType: 'positive',
      icon: 'Clock',
      color: 'warning'
    },
    {
      title: 'System Alerts',
      value: '2',
      change: '+1',
      changeType: 'negative',
      icon: 'AlertTriangle',
      color: 'error'
    }
  ];

  // Mock activity data
  const activityData = [
    {
      type: 'analysis',
      title: 'AI Analysis Completed',
      description: 'Mammogram analysis for Patient Maria Rodriguez (P-12345) completed with 97.8% confidence. Benign classification detected.',
      user: 'Dr. Sarah Johnson',
      timestamp: new Date(Date.now() - 300000) // 5 minutes ago
    },
    {
      type: 'upload',
      title: 'New Mammogram Uploaded',
      description: 'Digital mammogram images uploaded for Patient Jennifer Smith (P-12346). Bilateral MLO and CC views available.',
      user: 'Tech. Michael Chen',
      timestamp: new Date(Date.now() - 900000) // 15 minutes ago
    },
    {
      type: 'report',
      title: 'Medical Report Generated',
      description: 'Comprehensive diagnostic report generated for Patient Lisa Johnson (P-12347) including AI findings and recommendations.',
      user: 'Dr. Emily Davis',
      timestamp: new Date(Date.now() - 1800000) // 30 minutes ago
    },
    {
      type: 'review',
      title: 'Peer Review Completed',
      description: 'Second opinion provided for complex case Patient Sarah Wilson (P-12348). Consensus reached on treatment plan.',
      user: 'Dr. Robert Martinez',
      timestamp: new Date(Date.now() - 2700000) // 45 minutes ago
    },
    {
      type: 'alert',
      title: 'High Priority Case',
      description: 'Urgent review required for Patient Amanda Brown (P-12349). Suspicious findings detected requiring immediate attention.',
      user: 'AI System',
      timestamp: new Date(Date.now() - 3600000) // 1 hour ago
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, []);

  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
    setIsSidebarOpen(true);
  };

  const handleQuickAction = (action) => {
    console.log('Quick action clicked:', action);
  };

  const handleNotificationClick = (notification) => {
    console.log('Notification clicked:', notification);
  };

  const formatCurrentTime = () => {
    return currentTime?.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header 
        notificationCount={3}
        onNotificationClick={handleNotificationClick}
      />
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-heading font-bold text-foreground mb-2">
                  Welcome back, Dr. Johnson
                </h1>
                <p className="text-muted-foreground">
                  {formatCurrentTime()} • BreastCancer AI Dashboard
                </p>
              </div>
              <div className="hidden lg:flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground">Today's Status</p>
                  <p className="text-xs text-success">All systems operational</p>
                </div>
                <div className="w-3 h-3 bg-success rounded-full animate-pulse"></div>
              </div>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {metricsData?.map((metric, index) => (
              <MetricsCard
                key={index}
                title={metric?.title}
                value={metric?.value}
                change={metric?.change}
                changeType={metric?.changeType}
                icon={metric?.icon}
                color={metric?.color}
              />
            ))}
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Left Column - Activity Feed */}
            <div className="lg:col-span-2 space-y-8">
              <ActivityFeed activities={activityData} />
              
              {/* Analytics Charts */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <AnalyticsChart type="bar" title="Weekly Analysis Trends" />
                <AnalyticsChart type="line" title="Accuracy Over Time" />
              </div>
            </div>

            {/* Right Column - Quick Actions & Patient Search */}
            <div className="space-y-6">
              <QuickActions onActionClick={handleQuickAction} />
              <PatientSearch onPatientSelect={handlePatientSelect} />
            </div>
          </div>

          {/* Bottom Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <UpcomingAppointments />
            <SystemNotifications />
          </div>
        </div>
      </main>
      {/* Patient Sidebar */}
      <PatientSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        patientData={selectedPatient}
        onPatientSelect={handlePatientSelect}
        onQuickAction={handleQuickAction}
      />
    </div>
  );
};

export default Dashboard;