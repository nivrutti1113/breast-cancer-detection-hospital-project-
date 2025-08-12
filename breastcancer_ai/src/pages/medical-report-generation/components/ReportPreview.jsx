import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ReportPreview = ({ 
  reportData = null, 
  patientData = null, 
  onClose = () => {},
  onPrint = () => {},
  onExport = () => {}
}) => {
  const [previewMode, setPreviewMode] = useState('formatted');

  const mockPatientData = patientData || {
    name: 'Maria Rodriguez',
    age: 52,
    mrn: 'MRN-789456',
    dob: '1971-03-15',
    referringPhysician: 'Dr. Michael Chen'
  };

  const mockReportData = reportData || {
    template: 'diagnostic',
    sections: {
      demographics: `Patient: ${mockPatientData?.name}\nAge: ${mockPatientData?.age} years\nMRN: ${mockPatientData?.mrn}\nDOB: ${mockPatientData?.dob}\nReferring Physician: ${mockPatientData?.referringPhysician}`,
      clinical: 'Family history of breast cancer. Previous normal mammogram 12 months ago.',
      technique: `Digital mammography was performed in standard craniocaudal (CC) and mediolateral oblique (MLO) projections bilaterally.\n\nTechnical factors were optimized for patient body habitus.\nImage quality is adequate for diagnostic interpretation.`,
      findings: `Breast composition: Heterogeneously dense breast tissue (ACR Category C)\n\nRight breast: Scattered benign-appearing microcalcifications in the central region.\n\nLeft breast: Well-circumscribed mass measuring approximately 1.2 cm in the upper outer quadrant.`,
      'ai-analysis': `AI-assisted analysis performed using BreastCancer AI platform.\n\nPrediction: Benign\nConfidence Level: 94%\nRisk Score: 0.23\n\nAI findings correlate with radiologist interpretation.`,
      impression: `BI-RADS Category: 2 - Benign finding\n\nBenign mammographic findings. No evidence of malignancy.\n\nAI analysis supports benign classification with high confidence.`,
      recommendations: `Continue routine annual screening\nConsider ultrasound correlation if clinically indicated\nPatient counseling regarding benign findings`
    },
    timestamp: new Date()?.toISOString(),
    author: 'Dr. Sarah Johnson',
    credentials: 'MD, FACR'
  };

  const hospitalInfo = {
    name: 'Springfield Medical Center',
    address: '456 Healthcare Blvd, Springfield, IL 62701',
    phone: '(555) 987-6543',
    logo: 'SMC'
  };

  const formatSectionContent = (content) => {
    return content?.split('\n')?.map((line, index) => (
      <p key={index} className={`${line?.trim() === '' ? 'mb-2' : 'mb-1'} ${line?.includes(':') && line?.length < 50 ? 'font-medium' : ''}`}>
        {line || '\u00A0'}
      </p>
    ));
  };

  const getSectionTitle = (sectionId) => {
    const titles = {
      demographics: 'PATIENT DEMOGRAPHICS',
      clinical: 'CLINICAL HISTORY',
      technique: 'IMAGING TECHNIQUE',
      findings: 'IMAGING FINDINGS',
      'ai-analysis': 'AI-ASSISTED ANALYSIS',
      impression: 'IMPRESSION',
      recommendations: 'RECOMMENDATIONS'
    };
    return titles?.[sectionId] || sectionId?.toUpperCase();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-modal flex items-center justify-center p-4">
      <div className="bg-card rounded-lg medical-shadow-lg w-full max-w-4xl h-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div>
            <h2 className="text-lg font-heading font-semibold text-foreground">Report Preview</h2>
            <p className="text-sm text-muted-foreground">
              {mockPatientData?.name} • {new Date(mockReportData.timestamp)?.toLocaleDateString()}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant={previewMode === 'formatted' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setPreviewMode('formatted')}
            >
              Formatted
            </Button>
            <Button
              variant={previewMode === 'print' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setPreviewMode('print')}
            >
              Print View
            </Button>
            <Button
              variant="outline"
              size="sm"
              iconName="Printer"
              iconPosition="left"
              onClick={onPrint}
            >
              Print
            </Button>
            <Button
              variant="outline"
              size="sm"
              iconName="Download"
              iconPosition="left"
              onClick={() => onExport('pdf')}
            >
              Export PDF
            </Button>
            <Button
              variant="ghost"
              size="sm"
              iconName="X"
              onClick={onClose}
            />
          </div>
        </div>

        {/* Preview Content */}
        <div className="flex-1 overflow-y-auto">
          <div className={`${previewMode === 'print' ? 'bg-white text-black p-8 max-w-none' : 'bg-background p-6'} min-h-full`}>
            {/* Hospital Header */}
            <div className="text-center mb-8 pb-4 border-b-2 border-gray-300">
              <div className="flex items-center justify-center space-x-4 mb-2">
                <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">{hospitalInfo?.logo}</span>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{hospitalInfo?.name}</h1>
                  <p className="text-sm text-gray-600">Department of Radiology</p>
                </div>
              </div>
              <p className="text-sm text-gray-600">{hospitalInfo?.address} • {hospitalInfo?.phone}</p>
            </div>

            {/* Report Title */}
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-2">MAMMOGRAPHY REPORT</h2>
              <p className="text-sm text-gray-600">AI-Assisted Diagnostic Analysis</p>
            </div>

            {/* Report Content */}
            <div className="space-y-6">
              {Object.entries(mockReportData?.sections)?.map(([sectionId, content]) => (
                <div key={sectionId} className="mb-6">
                  <h3 className="text-sm font-bold text-gray-900 mb-3 pb-1 border-b border-gray-300">
                    {getSectionTitle(sectionId)}
                  </h3>
                  <div className="text-sm text-gray-800 leading-relaxed">
                    {formatSectionContent(content)}
                  </div>
                </div>
              ))}
            </div>

            {/* Signature Section */}
            <div className="mt-12 pt-6 border-t-2 border-gray-300">
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-900">Electronically signed by:</p>
                    <p className="text-sm text-gray-800">{mockReportData?.author}</p>
                    <p className="text-sm text-gray-600">{mockReportData?.credentials}</p>
                    <p className="text-sm text-gray-600">Board Certified Radiologist</p>
                  </div>
                  <div className="border-t border-gray-400 w-48 pt-2">
                    <p className="text-xs text-gray-600">Digital Signature</p>
                  </div>
                </div>
                <div>
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-900">Report Details:</p>
                    <p className="text-sm text-gray-600">
                      Date: {new Date(mockReportData.timestamp)?.toLocaleDateString()}
                    </p>
                    <p className="text-sm text-gray-600">
                      Time: {new Date(mockReportData.timestamp)?.toLocaleTimeString()}
                    </p>
                    <p className="text-sm text-gray-600">Report ID: RPT-{Date.now()}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-8 pt-4 border-t border-gray-300 text-center">
              <p className="text-xs text-gray-500">
                This report was generated using BreastCancer AI diagnostic platform with FDA-approved algorithms.
              </p>
              <p className="text-xs text-gray-500 mt-1">
                For questions regarding this report, please contact the Radiology Department at {hospitalInfo?.phone}
              </p>
            </div>

            {/* Certification Badges */}
            <div className="flex justify-center space-x-6 mt-6 pt-4 border-t border-gray-300">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mb-1">
                  <Icon name="Shield" size={20} color="white" />
                </div>
                <p className="text-xs text-gray-600">HIPAA Compliant</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center mb-1">
                  <Icon name="CheckCircle" size={20} color="white" />
                </div>
                <p className="text-xs text-gray-600">FDA Approved</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center mb-1">
                  <Icon name="Award" size={20} color="white" />
                </div>
                <p className="text-xs text-gray-600">ACR Certified</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportPreview;