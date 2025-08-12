import React from 'react';
import LoginForm from './LoginForm';
import Icon from '../../../components/AppIcon';

const MobileLoginView = () => {
  const quickStats = [
    { value: '98.7%', label: 'Accuracy', icon: 'Target' },
    { value: 'FDA', label: 'Approved', icon: 'Shield' },
    { value: 'HIPAA', label: 'Compliant', icon: 'Lock' }
  ];

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-sm mx-auto">
        {/* Quick Trust Indicators */}
        <div className="mb-8">
          <div className="flex justify-center space-x-6 mb-6">
            {quickStats?.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <Icon name={stat?.icon} size={16} className="text-primary" />
                </div>
                <div className="text-xs font-medium text-foreground">{stat?.value}</div>
                <div className="text-xs text-muted-foreground">{stat?.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Login Form */}
        <LoginForm />

        {/* Emergency Access Notice */}
        <div className="mt-6 p-4 bg-accent/5 border border-accent/20 rounded-lg">
          <div className="flex items-start space-x-3">
            <Icon name="Phone" size={16} className="text-accent mt-0.5" />
            <div>
              <p className="text-xs font-medium text-foreground mb-1">Emergency Access</p>
              <p className="text-xs text-muted-foreground">
                For urgent cases, contact IT support at (555) 123-4567
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-muted-foreground">
            © {new Date()?.getFullYear()} BreastCancer AI. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Medical AI Diagnostic Platform
          </p>
        </div>
      </div>
    </div>
  );
};

export default MobileLoginView;