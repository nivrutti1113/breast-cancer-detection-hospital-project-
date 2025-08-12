import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';

const QuickActions = ({ onActionClick = () => {} }) => {
  const navigate = useNavigate();

  const quickActions = [
    {
      id: 'new-analysis',
      title: 'New Analysis',
      description: 'Upload mammogram for AI analysis',
      icon: 'Brain',
      color: 'primary',
      path: '/image-upload-analysis'
    },
    {
      id: 'generate-report',
      title: 'Generate Report',
      description: 'Create medical report',
      icon: 'FileText',
      color: 'accent',
      path: '/medical-report-generation'
    },
    {
      id: 'patient-records',
      title: 'Patient Records',
      description: 'Manage patient information',
      icon: 'Users',
      color: 'success',
      path: '/patient-records-management'
    },
    {
      id: 'view-results',
      title: 'View Results',
      description: 'Review AI analysis results',
      icon: 'Eye',
      color: 'warning',
      path: '/ai-results-explainable-analysis'
    }
  ];

  const handleActionClick = (action) => {
    onActionClick(action);
    if (action?.path) {
      navigate(action?.path);
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 medical-shadow">
      <div className="mb-6">
        <h3 className="text-lg font-heading font-semibold text-foreground mb-2">Quick Actions</h3>
        <p className="text-sm text-muted-foreground">Frequently used functions for faster workflow</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {quickActions?.map((action) => (
          <Button
            key={action?.id}
            variant="outline"
            className="h-auto p-4 flex-col items-start text-left hover:bg-muted/50"
            onClick={() => handleActionClick(action)}
          >
            <div className="flex items-center space-x-3 mb-2 w-full">
              <div className={`p-2 rounded-lg ${
                action?.color === 'primary' ? 'bg-primary/10 text-primary' :
                action?.color === 'accent' ? 'bg-accent/10 text-accent' :
                action?.color === 'success'? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
              }`}>
                <Button
                  variant="ghost"
                  size="icon"
                  iconName={action?.icon}
                  iconSize={20}
                  className="p-0 h-auto w-auto hover:bg-transparent"
                />
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-foreground">{action?.title}</h4>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">{action?.description}</p>
          </Button>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;