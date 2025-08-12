import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const BulkActionsBar = ({ 
  selectedCount = 0,
  onClearSelection = () => {},
  onBulkExport = () => {},
  onBulkSchedule = () => {},
  onBulkReport = () => {},
  onBulkDelete = () => {}
}) => {
  const [isExporting, setIsExporting] = useState(false);

  const handleBulkExport = async (format) => {
    setIsExporting(true);
    try {
      await onBulkExport(format);
    } finally {
      setIsExporting(false);
    }
  };

  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
      <div className="bg-card border border-border rounded-lg medical-shadow-lg p-4 min-w-96">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <Icon name="CheckSquare" size={20} className="text-primary" />
              <span className="font-medium text-foreground">
                {selectedCount} patient{selectedCount !== 1 ? 's' : ''} selected
              </span>
            </div>
            <button
              onClick={onClearSelection}
              className="text-muted-foreground hover:text-foreground medical-hover"
            >
              <Icon name="X" size={16} />
            </button>
          </div>

          <div className="flex items-center space-x-2">
            {/* Export Dropdown */}
            <div className="relative group">
              <Button
                variant="outline"
                size="sm"
                iconName="Download"
                iconPosition="left"
                loading={isExporting}
                disabled={isExporting}
              >
                Export
              </Button>
              
              {/* Export Options */}
              <div className="absolute bottom-full mb-2 right-0 w-48 bg-popover border border-border rounded-lg medical-shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <div className="p-2">
                  <button
                    onClick={() => handleBulkExport('csv')}
                    className="w-full flex items-center space-x-2 px-3 py-2 text-left hover:bg-muted rounded-lg medical-hover"
                  >
                    <Icon name="FileSpreadsheet" size={16} className="text-muted-foreground" />
                    <span className="text-sm text-foreground">Export as CSV</span>
                  </button>
                  <button
                    onClick={() => handleBulkExport('pdf')}
                    className="w-full flex items-center space-x-2 px-3 py-2 text-left hover:bg-muted rounded-lg medical-hover"
                  >
                    <Icon name="FileText" size={16} className="text-muted-foreground" />
                    <span className="text-sm text-foreground">Export as PDF</span>
                  </button>
                  <button
                    onClick={() => handleBulkExport('excel')}
                    className="w-full flex items-center space-x-2 px-3 py-2 text-left hover:bg-muted rounded-lg medical-hover"
                  >
                    <Icon name="FileSpreadsheet" size={16} className="text-muted-foreground" />
                    <span className="text-sm text-foreground">Export as Excel</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Bulk Schedule */}
            <Button
              variant="outline"
              size="sm"
              iconName="Calendar"
              iconPosition="left"
              onClick={onBulkSchedule}
            >
              Schedule
            </Button>

            {/* Bulk Report */}
            <Button
              variant="outline"
              size="sm"
              iconName="FileText"
              iconPosition="left"
              onClick={onBulkReport}
            >
              Reports
            </Button>

            {/* Bulk Delete */}
            <Button
              variant="destructive"
              size="sm"
              iconName="Trash2"
              iconPosition="left"
              onClick={onBulkDelete}
            >
              Delete
            </Button>
          </div>
        </div>

        {/* Progress Bar for Export */}
        {isExporting && (
          <div className="mt-3">
            <div className="flex items-center space-x-2 mb-1">
              <Icon name="Download" size={14} className="text-primary" />
              <span className="text-xs text-muted-foreground">Preparing export...</span>
            </div>
            <div className="w-full bg-muted rounded-full h-1.5">
              <div className="bg-primary h-1.5 rounded-full animate-pulse" style={{ width: '60%' }}></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BulkActionsBar;