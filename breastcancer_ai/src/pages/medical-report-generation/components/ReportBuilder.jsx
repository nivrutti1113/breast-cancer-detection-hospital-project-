import React, { useState, useRef } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

import Select from '../../../components/ui/Select';

const ReportBuilder = ({ 
  patientData = null, 
  aiAnalysis = null, 
  onSave = () => {},
  onExport = () => {},
  onPreview = () => {}
}) => {
  const [selectedTemplate, setSelectedTemplate] = useState('diagnostic');
  const [reportData, setReportData] = useState({});
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [activeSection, setActiveSection] = useState('demographics');
  const textAreaRefs = useRef({});

  const mockPatientData = patientData || {
    id: 'P-12345',
    name: 'Maria Rodriguez',
    age: 52,
    mrn: 'MRN-789456',
    dob: '1971-03-15',
    phone: '(555) 123-4567',
    email: 'maria.rodriguez@email.com',
    address: '123 Main St, Springfield, IL 62701',
    insurance: 'Blue Cross Blue Shield',
    referringPhysician: 'Dr. Michael Chen',
    clinicalHistory: 'Family history of breast cancer. Previous normal mammogram 12 months ago.'
  };

  const mockAiAnalysis = aiAnalysis || {
    prediction: 'Benign',
    confidence: 0.94,
    riskScore: 0.23,
    findings: [
      { type: 'mass', location: 'Upper outer quadrant, left breast', confidence: 0.89, description: 'Well-circumscribed mass measuring approximately 1.2 cm' },
      { type: 'calcification', location: 'Central region, right breast', confidence: 0.76, description: 'Scattered benign-appearing microcalcifications' }
    ],
    recommendations: [
      'Continue routine annual screening',
      'Consider ultrasound correlation if clinically indicated',
      'Patient counseling regarding benign findings'
    ]
  };

  const templateOptions = [
    { value: 'diagnostic', label: 'Diagnostic Report' },
    { value: 'screening', label: 'Screening Summary' },
    { value: 'research', label: 'Research Documentation' },
    { value: 'consultation', label: 'Consultation Report' }
  ];

  const reportSections = [
    { id: 'demographics', label: 'Patient Demographics', icon: 'User' },
    { id: 'clinical', label: 'Clinical History', icon: 'FileText' },
    { id: 'technique', label: 'Imaging Technique', icon: 'Camera' },
    { id: 'findings', label: 'Imaging Findings', icon: 'Search' },
    { id: 'ai-analysis', label: 'AI Analysis', icon: 'Brain' },
    { id: 'impression', label: 'Impression', icon: 'Eye' },
    { id: 'recommendations', label: 'Recommendations', icon: 'CheckSquare' }
  ];

  const [sectionContent, setSectionContent] = useState({
    demographics: `Patient: ${mockPatientData?.name}\nAge: ${mockPatientData?.age} years\nMRN: ${mockPatientData?.mrn}\nDOB: ${mockPatientData?.dob}\nReferring Physician: ${mockPatientData?.referringPhysician}`,
    clinical: mockPatientData?.clinicalHistory,
    technique: `Digital mammography was performed in standard craniocaudal (CC) and mediolateral oblique (MLO) projections bilaterally.\n\nTechnical factors were optimized for patient body habitus.\nImage quality is adequate for diagnostic interpretation.`,
    findings: `Breast composition: Heterogeneously dense breast tissue (ACR Category C)\n\nRight breast: ${mockAiAnalysis?.findings?.find(f => f?.location?.includes('right'))?.description || 'No significant abnormalities identified.'}\n\nLeft breast: ${mockAiAnalysis?.findings?.find(f => f?.location?.includes('left'))?.description || 'No significant abnormalities identified.'}`,
    'ai-analysis': `AI-assisted analysis performed using BreastCancer AI platform.\n\nPrediction: ${mockAiAnalysis?.prediction}\nConfidence Level: ${Math.round(mockAiAnalysis?.confidence * 100)}%\nRisk Score: ${mockAiAnalysis?.riskScore?.toFixed(2)}\n\nAI findings correlate with radiologist interpretation.`,
    impression: `BI-RADS Category: 2 - Benign finding\n\nBenign mammographic findings. No evidence of malignancy.\n\nAI analysis supports benign classification with high confidence.`,
    recommendations: mockAiAnalysis?.recommendations?.join('\n')
  });

  const handleSectionContentChange = (sectionId, content) => {
    setSectionContent(prev => ({
      ...prev,
      [sectionId]: content
    }));
  };

  const handleVoiceToggle = () => {
    setIsVoiceRecording(!isVoiceRecording);
    // Voice recording implementation would go here
  };

  const handleAutoComplete = (sectionId) => {
    // Medical terminology auto-completion would go here
    const suggestions = [
      'well-circumscribed mass',
      'microcalcifications',
      'architectural distortion',
      'asymmetric density',
      'skin thickening'
    ];
    // Implementation for showing suggestions
  };

  const handleSave = () => {
    const reportPayload = {
      template: selectedTemplate,
      patientId: mockPatientData?.id,
      sections: sectionContent,
      timestamp: new Date()?.toISOString(),
      author: 'Dr. Sarah Johnson'
    };
    onSave(reportPayload);
  };

  const handleExport = (format) => {
    const exportData = {
      format,
      content: sectionContent,
      patient: mockPatientData,
      analysis: mockAiAnalysis
    };
    onExport(exportData);
  };

  return (
    <div className="h-full flex flex-col bg-card">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div>
          <h3 className="font-heading font-semibold text-foreground">Medical Report Builder</h3>
          <p className="text-sm text-muted-foreground">
            Patient: {mockPatientData?.name} • MRN: {mockPatientData?.mrn}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant={isVoiceRecording ? "default" : "outline"}
            size="sm"
            iconName={isVoiceRecording ? "MicOff" : "Mic"}
            iconPosition="left"
            onClick={handleVoiceToggle}
          >
            {isVoiceRecording ? 'Stop' : 'Voice'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            iconName="Eye"
            iconPosition="left"
            onClick={onPreview}
          >
            Preview
          </Button>
        </div>
      </div>
      {/* Template Selection */}
      <div className="p-4 border-b border-border bg-muted/30">
        <Select
          label="Report Template"
          options={templateOptions}
          value={selectedTemplate}
          onChange={setSelectedTemplate}
          className="max-w-xs"
        />
      </div>
      {/* Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Section Navigation */}
        <div className="w-64 border-r border-border bg-muted/30 overflow-y-auto">
          <div className="p-4">
            <h4 className="font-heading font-medium text-foreground mb-3">Report Sections</h4>
            <nav className="space-y-1">
              {reportSections?.map((section) => (
                <button
                  key={section?.id}
                  onClick={() => setActiveSection(section?.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 text-left rounded-lg medical-hover ${
                    activeSection === section?.id
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  <Icon name={section?.icon} size={16} />
                  <span className="text-sm font-medium">{section?.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content Editor */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-border">
            <h4 className="font-heading font-medium text-foreground">
              {reportSections?.find(s => s?.id === activeSection)?.label}
            </h4>
          </div>

          <div className="flex-1 p-4 overflow-y-auto">
            <div className="space-y-4">
              {/* Content Editor */}
              <div className="relative">
                <textarea
                  ref={el => textAreaRefs.current[activeSection] = el}
                  value={sectionContent?.[activeSection] || ''}
                  onChange={(e) => handleSectionContentChange(activeSection, e?.target?.value)}
                  placeholder={`Enter ${reportSections?.find(s => s?.id === activeSection)?.label?.toLowerCase()} content...`}
                  className="w-full h-64 p-4 border border-border rounded-lg bg-background text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                />
                
                {/* Formatting Toolbar */}
                <div className="absolute top-2 right-2 flex items-center space-x-1 bg-background border border-border rounded-lg p-1">
                  <Button variant="ghost" size="sm" iconName="Bold" />
                  <Button variant="ghost" size="sm" iconName="Italic" />
                  <Button variant="ghost" size="sm" iconName="Underline" />
                  <Button variant="ghost" size="sm" iconName="List" />
                </div>
              </div>

              {/* AI Suggestions */}
              {activeSection === 'findings' && (
                <div className="bg-accent/10 border border-accent/20 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <Icon name="Brain" size={16} className="text-accent" />
                    <h5 className="font-medium text-foreground">AI Suggestions</h5>
                  </div>
                  <div className="space-y-2">
                    {mockAiAnalysis?.findings?.map((finding, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          const currentContent = sectionContent?.[activeSection] || '';
                          const newContent = currentContent + '\n' + finding?.description;
                          handleSectionContentChange(activeSection, newContent);
                        }}
                        className="w-full text-left p-3 bg-background border border-border rounded-lg hover:bg-muted medical-hover"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-foreground capitalize">{finding?.type}</span>
                          <span className="text-xs text-muted-foreground">{Math.round(finding?.confidence * 100)}% confidence</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{finding?.description}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Medical Templates */}
              {activeSection === 'impression' && (
                <div className="bg-muted/50 border border-border rounded-lg p-4">
                  <h5 className="font-medium text-foreground mb-3">BI-RADS Templates</h5>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { category: '1', description: 'Negative' },
                      { category: '2', description: 'Benign' },
                      { category: '3', description: 'Probably Benign' },
                      { category: '4', description: 'Suspicious' },
                      { category: '5', description: 'Highly Suspicious' },
                      { category: '6', description: 'Known Malignancy' }
                    ]?.map((birads) => (
                      <button
                        key={birads?.category}
                        onClick={() => {
                          const template = `BI-RADS Category: ${birads?.category} - ${birads?.description}`;
                          handleSectionContentChange(activeSection, template);
                        }}
                        className="p-2 text-left bg-background border border-border rounded hover:bg-muted medical-hover"
                      >
                        <div className="text-sm font-medium text-foreground">Category {birads?.category}</div>
                        <div className="text-xs text-muted-foreground">{birads?.description}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Footer Actions */}
      <div className="flex items-center justify-between p-4 border-t border-border bg-muted/30">
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Icon name="Clock" size={16} />
          <span>Last saved: {new Date()?.toLocaleTimeString()}</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            iconName="Save"
            iconPosition="left"
            onClick={handleSave}
          >
            Save Draft
          </Button>
          <Button
            variant="outline"
            size="sm"
            iconName="Download"
            iconPosition="left"
            onClick={() => handleExport('pdf')}
          >
            Export PDF
          </Button>
          <Button
            variant="default"
            size="sm"
            iconName="Send"
            iconPosition="left"
            onClick={() => handleExport('final')}
          >
            Finalize Report
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ReportBuilder;