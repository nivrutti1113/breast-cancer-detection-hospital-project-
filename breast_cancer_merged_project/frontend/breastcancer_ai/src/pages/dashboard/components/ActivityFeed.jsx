import React from 'react';
import Icon from '../../../components/AppIcon';

const ActivityFeed = ({ activities = [] }) => {
  const getActivityIcon = (type) => {
    switch (type) {
      case 'analysis':
        return 'Brain';
      case 'report':
        return 'FileText';
      case 'upload':
        return 'Upload';
      case 'review':
        return 'Eye';
      case 'alert':
        return 'AlertTriangle';
      default:
        return 'Activity';
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'analysis':
        return 'text-accent bg-accent/10';
      case 'report':
        return 'text-primary bg-primary/10';
      case 'upload':
        return 'text-success bg-success/10';
      case 'review':
        return 'text-warning bg-warning/10';
      case 'alert':
        return 'text-error bg-error/10';
      default:
        return 'text-muted-foreground bg-muted';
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

  return (
    <div className="bg-card border border-border rounded-lg medical-shadow">
      <div className="p-4 border-b border-border">
        <h3 className="text-lg font-heading font-semibold text-foreground">Recent Activity</h3>
        <p className="text-sm text-muted-foreground">Latest system activities and analyses</p>
      </div>
      <div className="max-h-96 overflow-y-auto">
        {activities?.length === 0 ? (
          <div className="p-8 text-center">
            <Icon name="Activity" size={48} className="text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No recent activities</p>
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {activities?.map((activity, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 hover:bg-muted/50 rounded-lg medical-transition">
                <div className={`p-2 rounded-full ${getActivityColor(activity?.type)}`}>
                  <Icon name={getActivityIcon(activity?.type)} size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-foreground truncate">
                      {activity?.title}
                    </p>
                    <span className="text-xs text-muted-foreground ml-2">
                      {formatTime(activity?.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                    {activity?.description}
                  </p>
                  {activity?.user && (
                    <p className="text-xs text-muted-foreground mt-1">
                      by {activity?.user}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityFeed;