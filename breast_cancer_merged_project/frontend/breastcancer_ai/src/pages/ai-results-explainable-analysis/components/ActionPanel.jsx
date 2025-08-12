import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ActionPanel = ({ 
  onReportGenerate = () => {},
  onCaseShare = () => {},
  onHISIntegration = () => {},
  onPrintResults = () => {},
  onExportData = () => {},
  onSaveAnnotations = () => {}
}) => {
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [exportFormat, setExportFormat] = useState('pdf');
  const [shareOptions, setShareOptions] = useState({
    includeImages: true,
    includeAnalysis: true,
    includeRecommendations: true,
    anonymize: false
  });

  const handleReportGenerate = async () => {
    setIsGeneratingReport(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API call
      onReportGenerate();
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleCaseShare = async () => {
    setIsSharing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API call
      onCaseShare(shareOptions);
    } finally {
      setIsSharing(false);
    }
  };

  const quickActions = [
    {
      id: 'report',
      label: 'Generate Report',
      icon: 'FileText',
      description: 'Create comprehensive medical report',
      action: handleReportGenerate,
      loading: isGeneratingReport,
      variant: 'default'
    },
    {
      id: 'share',
      label: 'Share Case',
      icon: 'Share2',
      description: 'Share with colleagues for consultation',
      action: handleCaseShare,
      loading: isSharing,
      variant: 'outline'
    },
    {
      id: 'his',
      label: 'Update HIS',
      icon: 'Database',
      description: 'Sync with hospital information system',
      action: onHISIntegration,
      variant: 'outline'
    },
    {
      id: 'print',
      label: 'Print Results',
      icon: 'Printer',
      description: 'Print analysis for patient records',
      action: onPrintResults,
      variant: 'ghost'
    }
  ];

  const exportOptions = [
    { value: 'pdf', label: 'PDF Report', icon: 'FileText' },
    { value: 'dicom', label: 'DICOM with Annotations', icon: 'Image' },
    { value: 'json', label: 'Analysis Data (JSON)', icon: 'Code' },
    { value: 'csv', label: 'Results Summary (CSV)', icon: 'Table' }
  ];

  const integrationOptions = [
    { id: 'epic', name: 'Epic EMR', status: 'connected', icon: 'Database' },
    { id: 'cerner', name: 'Cerner PowerChart', status: 'available', icon: 'Server' },
    { id: 'pacs', name: 'PACS System', status: 'connected', icon: 'HardDrive' },
    { id: 'ris', name: 'RIS Integration', status: 'available', icon: 'Network' }
  ];

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div className="bg-card border border-border rounded-lg medical-shadow p-4">
        <h3 className="font-heading font-semibold text-foreground mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-3">
          {quickActions?.map((action) => (
            <Button
              key={action?.id}
              variant={action?.variant}
              className="h-auto p-4 flex-col items-start text-left"
              onClick={action?.action}
              loading={action?.loading}
              disabled={action?.loading}
            >
              <div className="flex items-center space-x-2 mb-1">
                <Icon name={action?.icon} size={18} />
                <span className="font-medium">{action?.label}</span>
              </div>
              <span className="text-xs opacity-80">{action?.description}</span>
            </Button>
          ))}
        </div>
      </div>
      {/* Export Options */}
      <div className="bg-card border border-border rounded-lg medical-shadow p-4">
        <h3 className="font-heading font-semibold text-foreground mb-4">Export Data</h3>
        <div className="space-y-3">
          <div className="flex items-center space-x-2 mb-3">
            <span className="text-sm text-muted-foreground">Format:</span>
            <select
              value={exportFormat}
              onChange={(e) => setExportFormat(e?.target?.value)}
              className="px-3 py-1 bg-input border border-border rounded-lg text-sm text-foreground"
            >
              {exportOptions?.map((option) => (
                <option key={option?.value} value={option?.value}>
                  {option?.label}
                </option>
              ))}
            </select>
          </div>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => onExportData(exportFormat)}
            iconName="Download"
            iconPosition="left"
          >
            Export as {exportOptions?.find(opt => opt?.value === exportFormat)?.label}
          </Button>
        </div>
      </div>
      {/* Share Configuration */}
      <div className="bg-card border border-border rounded-lg medical-shadow p-4">
        <h3 className="font-heading font-semibold text-foreground mb-4">Share Settings</h3>
        <div className="space-y-3">
          {Object.entries(shareOptions)?.map(([key, value]) => (
            <label key={key} className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={value}
                onChange={(e) => setShareOptions(prev => ({
                  ...prev,
                  [key]: e?.target?.checked
                }))}
                className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
              />
              <span className="text-sm text-foreground capitalize">
                {key?.replace(/([A-Z])/g, ' $1')?.toLowerCase()}
              </span>
            </label>
          ))}
        </div>
      </div>
      {/* System Integration */}
      <div className="bg-card border border-border rounded-lg medical-shadow p-4">
        <h3 className="font-heading font-semibold text-foreground mb-4">System Integration</h3>
        <div className="space-y-2">
          {integrationOptions?.map((system) => (
            <div key={system?.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center space-x-3">
                <Icon name={system?.icon} size={16} className="text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">{system?.name}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  system?.status === 'connected' ?'text-success bg-success/10' :'text-muted-foreground bg-muted'
                }`}>
                  {system?.status}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onHISIntegration(system?.id)}
                  disabled={system?.status === 'connected'}
                >
                  {system?.status === 'connected' ? (
                    <Icon name="CheckCircle" size={16} />
                  ) : (
                    <Icon name="Link" size={16} />
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Additional Tools */}
      <div className="bg-card border border-border rounded-lg medical-shadow p-4">
        <h3 className="font-heading font-semibold text-foreground mb-4">Additional Tools</h3>
        <div className="space-y-2">
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={onSaveAnnotations}
            iconName="Save"
            iconPosition="left"
          >
            Save Annotations
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            iconName="MessageSquare"
            iconPosition="left"
          >
            Add Clinical Notes
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            iconName="Calendar"
            iconPosition="left"
          >
            Schedule Follow-up
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start"
            iconName="Users"
            iconPosition="left"
          >
            Request Peer Review
          </Button>
        </div>
      </div>
      {/* Emergency Actions */}
      <div className="bg-card border border-error/20 rounded-lg medical-shadow p-4">
        <h3 className="font-heading font-semibold text-error mb-4 flex items-center">
          <Icon name="AlertTriangle" size={18} className="mr-2" />
          Emergency Actions
        </h3>
        <div className="space-y-2">
          <Button
            variant="destructive"
            className="w-full justify-start"
            iconName="Phone"
            iconPosition="left"
          >
            Contact Patient Immediately
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start border-warning text-warning hover:bg-warning/10"
            iconName="AlertCircle"
            iconPosition="left"
          >
            Flag for Urgent Review
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ActionPanel;