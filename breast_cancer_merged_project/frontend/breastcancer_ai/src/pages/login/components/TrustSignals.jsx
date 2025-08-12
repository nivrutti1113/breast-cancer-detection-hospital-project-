import React from 'react';
import Icon from '../../../components/AppIcon';

const TrustSignals = () => {
  const certifications = [
    {
      name: 'FDA Approved',
      icon: 'Shield',
      description: 'FDA 510(k) cleared for clinical use',
      color: 'text-success'
    },
    {
      name: 'HIPAA Compliant',
      icon: 'Lock',
      description: 'Full healthcare data protection',
      color: 'text-accent'
    },
    {
      name: 'CE Marked',
      icon: 'CheckCircle',
      description: 'European medical device certification',
      color: 'text-primary'
    }
  ];

  const statistics = [
    {
      value: '98.7%',
      label: 'Diagnostic Accuracy',
      icon: 'Target',
      description: 'Validated across 50,000+ cases'
    },
    {
      value: '2.3s',
      label: 'Analysis Time',
      icon: 'Zap',
      description: 'Average processing speed'
    },
    {
      value: '500+',
      label: 'Healthcare Partners',
      icon: 'Building2',
      description: 'Hospitals and clinics worldwide'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Platform Benefits */}
      <div className="bg-card border border-border rounded-lg p-6 medical-shadow">
        <h3 className="text-lg font-heading font-semibold text-foreground mb-4">
          AI-Powered Breast Cancer Detection
        </h3>
        <div className="space-y-4">
          {statistics?.map((stat, index) => (
            <div key={index} className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Icon name={stat?.icon} size={20} className="text-primary" />
              </div>
              <div>
                <div className="flex items-baseline space-x-2">
                  <span className="text-2xl font-heading font-bold text-foreground">
                    {stat?.value}
                  </span>
                  <span className="text-sm font-medium text-muted-foreground">
                    {stat?.label}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {stat?.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Certifications */}
      <div className="bg-card border border-border rounded-lg p-6 medical-shadow">
        <h3 className="text-lg font-heading font-semibold text-foreground mb-4">
          Medical Certifications
        </h3>
        <div className="space-y-4">
          {certifications?.map((cert, index) => (
            <div key={index} className="flex items-center space-x-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                cert?.color === 'text-success' ? 'bg-success/10' :
                cert?.color === 'text-accent'? 'bg-accent/10' : 'bg-primary/10'
              }`}>
                <Icon name={cert?.icon} size={16} className={cert?.color} />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{cert?.name}</p>
                <p className="text-xs text-muted-foreground">{cert?.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Professional Testimonial */}
      <div className="bg-card border border-border rounded-lg p-6 medical-shadow">
        <div className="flex items-start space-x-4">
          <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
            <span className="text-sm font-medium text-primary-foreground">DR</span>
          </div>
          <div>
            <blockquote className="text-sm text-foreground mb-3">
              "BreastCancer AI has revolutionized our diagnostic workflow. The accuracy and speed of analysis allows us to provide better patient care and catch cases we might have missed."
            </blockquote>
            <div>
              <p className="text-sm font-medium text-foreground">Dr. Emily Rodriguez</p>
              <p className="text-xs text-muted-foreground">Chief Radiologist, Memorial Medical Center</p>
            </div>
          </div>
        </div>
      </div>
      {/* Security Notice */}
      <div className="bg-muted/50 border border-border rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <Icon name="Info" size={16} className="text-accent mt-0.5" />
          <div>
            <p className="text-xs font-medium text-foreground mb-1">Secure Medical Platform</p>
            <p className="text-xs text-muted-foreground">
              All data is encrypted and stored in compliance with healthcare regulations. 
              Your patient information is protected with enterprise-grade security.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrustSignals;