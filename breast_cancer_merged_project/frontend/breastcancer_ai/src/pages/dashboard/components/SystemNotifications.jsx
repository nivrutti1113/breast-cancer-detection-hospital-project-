import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const SystemNotifications = ({ notifications = [] }) => {
  const [dismissedNotifications, setDismissedNotifications] = useState(new Set());

  const mockNotifications = notifications?.length > 0 ? notifications : [
    {
      id: 1,
      type: 'info',
      title: 'System Update Available',
      message: 'New AI model version 2.1.3 is ready for deployment with improved accuracy.',
      timestamp: new Date(Date.now() - 1800000), // 30 minutes ago
      priority: 'medium',
      dismissible: true
    },
    {
      id: 2,
      type: 'warning',
      title: 'Storage Space Alert',
      message: 'Medical image storage is at 85% capacity. Consider archiving older files.',
      timestamp: new Date(Date.now() - 3600000), // 1 hour ago
      priority: 'high',
      dismissible: true
    },
    {
      id: 3,
      type: 'success',
      title: 'Backup Completed',
      message: 'Daily patient data backup completed successfully at 2:00 AM.',
      timestamp: new Date(Date.now() - 21600000), // 6 hours ago
      priority: 'low',
      dismissible: true
    },
    {
      id: 4,
      type: 'error',
      title: 'Network Connectivity Issue',
      message: 'Intermittent connection to external PACS system detected.',
      timestamp: new Date(Date.now() - 900000), // 15 minutes ago
      priority: 'high',
      dismissible: false
    }
  ];

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'success':
        return 'CheckCircle';
      case 'warning':
        return 'AlertTriangle';
      case 'error':
        return 'AlertCircle';
      case 'info':
        return 'Info';
      default:
        return 'Bell';
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case 'success':
        return 'text-success bg-success/10 border-success/20';
      case 'warning':
        return 'text-warning bg-warning/10 border-warning/20';
      case 'error':
        return 'text-error bg-error/10 border-error/20';
      case 'info':
        return 'text-accent bg-accent/10 border-accent/20';
      default:
        return 'text-muted-foreground bg-muted border-border';
    }
  };

  const getPriorityBorder = (priority) => {
    switch (priority) {
      case 'high':
        return 'border-l-error';
      case 'medium':
        return 'border-l-warning';
      case 'low':
        return 'border-l-success';
      default:
        return 'border-l-muted';
    }
  };

  const formatTime = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now - time) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return time?.toLocaleDateString();
  };

  const handleDismiss = (notificationId) => {
    setDismissedNotifications(prev => new Set([...prev, notificationId]));
  };

  const visibleNotifications = mockNotifications?.filter(
    notification => !dismissedNotifications?.has(notification?.id)
  );

  return (
    <div className="bg-card border border-border rounded-lg medical-shadow">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-heading font-semibold text-foreground">System Notifications</h3>
            <p className="text-sm text-muted-foreground">
              {visibleNotifications?.length} active notification{visibleNotifications?.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Button variant="ghost" size="sm" iconName="Settings" iconPosition="left">
            Settings
          </Button>
        </div>
      </div>
      <div className="max-h-96 overflow-y-auto">
        {visibleNotifications?.length === 0 ? (
          <div className="p-8 text-center">
            <Icon name="Bell" size={48} className="text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No active notifications</p>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {visibleNotifications?.map((notification) => (
              <div
                key={notification?.id}
                className={`p-4 border-l-4 rounded-lg ${getPriorityBorder(notification?.priority)} ${getNotificationColor(notification?.type)}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    <Icon 
                      name={getNotificationIcon(notification?.type)} 
                      size={20} 
                      className="mt-0.5"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-medium text-foreground truncate">
                          {notification?.title}
                        </h4>
                        <span className="text-xs text-muted-foreground ml-2">
                          {formatTime(notification?.timestamp)}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {notification?.message}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          notification?.priority === 'high' ? 'bg-error/10 text-error' :
                          notification?.priority === 'medium'? 'bg-warning/10 text-warning' : 'bg-success/10 text-success'
                        }`}>
                          {notification?.priority} priority
                        </span>
                        {notification?.dismissible && (
                          <Button
                            variant="ghost"
                            size="xs"
                            onClick={() => handleDismiss(notification?.id)}
                            iconName="X"
                            iconPosition="left"
                          >
                            Dismiss
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {visibleNotifications?.length > 0 && (
        <div className="p-3 border-t border-border">
          <Button variant="ghost" size="sm" className="w-full">
            View All Notifications
          </Button>
        </div>
      )}
    </div>
  );
};

export default SystemNotifications;