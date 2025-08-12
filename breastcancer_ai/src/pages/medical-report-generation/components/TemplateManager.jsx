import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const TemplateManager = ({ 
  isOpen = false, 
  onClose = () => {},
  onTemplateSelect = () => {},
  onTemplateCreate = () => {}
}) => {
  const [activeTab, setActiveTab] = useState('templates');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState(null);

  const mockTemplates = [
    {
      id: 'diagnostic-standard',
      name: 'Standard Diagnostic Report',
      description: 'Comprehensive diagnostic mammography report with all standard sections',
      category: 'diagnostic',
      usage: 156,
      lastModified: '2025-01-10',
      sections: ['demographics', 'clinical', 'technique', 'findings', 'impression', 'recommendations'],
      isDefault: true
    },
    {
      id: 'screening-brief',
      name: 'Screening Summary',
      description: 'Concise screening mammography report for routine examinations',
      category: 'screening',
      usage: 89,
      lastModified: '2025-01-08',
      sections: ['demographics', 'technique', 'findings', 'impression'],
      isDefault: false
    },
    {
      id: 'research-detailed',
      name: 'Research Documentation',
      description: 'Detailed template for research studies with extended AI analysis section',
      category: 'research',
      usage: 23,
      lastModified: '2025-01-05',
      sections: ['demographics', 'clinical', 'technique', 'findings', 'ai-analysis', 'statistical-analysis', 'impression'],
      isDefault: false
    },
    {
      id: 'consultation-referral',
      name: 'Consultation Report',
      description: 'Template for second opinion consultations and referrals',
      category: 'consultation',
      usage: 67,
      lastModified: '2025-01-07',
      sections: ['demographics', 'referral-reason', 'findings', 'comparison', 'impression', 'recommendations'],
      isDefault: false
    }
  ];

  const mockCustomTemplates = [
    {
      id: 'custom-1',
      name: 'Dr. Johnson\'s Template',
      description: 'Personalized template with preferred terminology and structure',
      createdBy: 'Dr. Sarah Johnson',
      createdDate: '2025-01-09',
      usage: 12
    },
    {
      id: 'custom-2',
      name: 'Oncology Focused',
      description: 'Template optimized for oncology consultations',
      createdBy: 'Dr. Michael Chen',
      createdDate: '2025-01-06',
      usage: 8
    }
  ];

  const filteredTemplates = mockTemplates?.filter(template =>
    template?.name?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
    template?.description?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
    template?.category?.toLowerCase()?.includes(searchQuery?.toLowerCase())
  );

  const getCategoryColor = (category) => {
    switch (category) {
      case 'diagnostic': return 'bg-blue-100 text-blue-800';
      case 'screening': return 'bg-green-100 text-green-800';
      case 'research': return 'bg-purple-100 text-purple-800';
      case 'consultation': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
    onTemplateSelect(template);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-modal flex items-center justify-center p-4">
      <div className="bg-card rounded-lg medical-shadow-lg w-full max-w-4xl h-full max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div>
            <h2 className="text-lg font-heading font-semibold text-foreground">Template Manager</h2>
            <p className="text-sm text-muted-foreground">Choose or create report templates</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            iconName="X"
            onClick={onClose}
          />
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border">
          <button
            onClick={() => setActiveTab('templates')}
            className={`flex-1 px-4 py-3 text-sm font-medium medical-hover ${
              activeTab === 'templates' ?'text-primary border-b-2 border-primary bg-primary/5' :'text-muted-foreground hover:text-foreground'
            }`}
          >
            Standard Templates
          </button>
          <button
            onClick={() => setActiveTab('custom')}
            className={`flex-1 px-4 py-3 text-sm font-medium medical-hover ${
              activeTab === 'custom' ?'text-primary border-b-2 border-primary bg-primary/5' :'text-muted-foreground hover:text-foreground'
            }`}
          >
            Custom Templates
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-border">
          <Input
            type="search"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e?.target?.value)}
            className="max-w-md"
          />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === 'templates' && (
            <div className="space-y-4">
              {filteredTemplates?.map((template) => (
                <div
                  key={template?.id}
                  className={`p-4 border rounded-lg cursor-pointer medical-hover ${
                    selectedTemplate?.id === template?.id
                      ? 'border-primary bg-primary/5' :'border-border hover:border-primary/50'
                  }`}
                  onClick={() => handleTemplateSelect(template)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="font-heading font-medium text-foreground">{template?.name}</h3>
                        {template?.isDefault && (
                          <span className="px-2 py-1 bg-accent text-accent-foreground text-xs rounded-full">
                            Default
                          </span>
                        )}
                        <span className={`px-2 py-1 text-xs rounded-full ${getCategoryColor(template?.category)}`}>
                          {template?.category}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{template?.description}</p>
                      <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                        <span>Used {template?.usage} times</span>
                        <span>Modified {template?.lastModified}</span>
                        <span>{template?.sections?.length} sections</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        iconName="Eye"
                        onClick={(e) => {
                          e?.stopPropagation();
                          // Preview template
                        }}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        iconName="Copy"
                        onClick={(e) => {
                          e?.stopPropagation();
                          // Duplicate template
                        }}
                      />
                    </div>
                  </div>
                  
                  {/* Section Preview */}
                  <div className="flex flex-wrap gap-2">
                    {template?.sections?.map((section) => (
                      <span
                        key={section}
                        className="px-2 py-1 bg-muted text-muted-foreground text-xs rounded"
                      >
                        {section?.replace('-', ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'custom' && (
            <div className="space-y-4">
              {/* Create New Template */}
              <div className="p-4 border-2 border-dashed border-border rounded-lg text-center">
                <Icon name="Plus" size={24} className="text-muted-foreground mx-auto mb-2" />
                <h3 className="font-heading font-medium text-foreground mb-1">Create New Template</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Build a custom template tailored to your workflow
                </p>
                <Button
                  variant="outline"
                  iconName="Plus"
                  iconPosition="left"
                  onClick={onTemplateCreate}
                >
                  Create Template
                </Button>
              </div>

              {/* Custom Templates List */}
              {mockCustomTemplates?.map((template) => (
                <div
                  key={template?.id}
                  className="p-4 border border-border rounded-lg hover:border-primary/50 cursor-pointer medical-hover"
                  onClick={() => handleTemplateSelect(template)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="font-heading font-medium text-foreground">{template?.name}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{template?.description}</p>
                      <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                        <span>Created by {template?.createdBy}</span>
                        <span>{template?.createdDate}</span>
                        <span>Used {template?.usage} times</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        iconName="Edit"
                        onClick={(e) => {
                          e?.stopPropagation();
                          // Edit template
                        }}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        iconName="Trash2"
                        onClick={(e) => {
                          e?.stopPropagation();
                          // Delete template
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-border">
          <div className="text-sm text-muted-foreground">
            {selectedTemplate ? `Selected: ${selectedTemplate?.name}` : 'No template selected'}
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="default"
              disabled={!selectedTemplate}
              onClick={() => {
                if (selectedTemplate) {
                  onTemplateSelect(selectedTemplate);
                  onClose();
                }
              }}
            >
              Use Template
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateManager;