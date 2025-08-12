import React, { useState, useRef } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ImageUploadZone = ({ onFileUpload, isProcessing = false, uploadedFile = null }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const supportedFormats = ['.dcm', '.jpg', '.jpeg', '.png', '.tiff'];
  const maxFileSize = '50MB';

  const handleDragOver = (e) => {
    e?.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e?.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e?.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e?.dataTransfer?.files);
    if (files?.length > 0) {
      handleFileSelection(files?.[0]);
    }
  };

  const handleFileSelection = (file) => {
    // Validate file type
    const fileExtension = '.' + file?.name?.split('.')?.pop()?.toLowerCase();
    if (!supportedFormats?.includes(fileExtension)) {
      alert(`Unsupported file format. Please upload: ${supportedFormats?.join(', ')}`);
      return;
    }

    // Validate file size (50MB = 50 * 1024 * 1024 bytes)
    if (file?.size > 50 * 1024 * 1024) {
      alert(`File size exceeds ${maxFileSize}. Please select a smaller file.`);
      return;
    }

    onFileUpload(file);
  };

  const handleFileInputChange = (e) => {
    const file = e?.target?.files?.[0];
    if (file) {
      handleFileSelection(file);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef?.current?.click();
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i))?.toFixed(2)) + ' ' + sizes?.[i];
  };

  if (uploadedFile) {
    return (
      <div className="bg-card border-2 border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-heading font-semibold text-foreground">Uploaded Image</h3>
          <Button
            variant="outline"
            size="sm"
            iconName="X"
            iconPosition="left"
            onClick={() => onFileUpload(null)}
            disabled={isProcessing}
          >
            Remove
          </Button>
        </div>
        <div className="flex items-center space-x-4 p-4 bg-muted/50 rounded-lg">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
            <Icon name="FileImage" size={24} className="text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-foreground truncate">{uploadedFile?.name}</p>
            <p className="text-sm text-muted-foreground">
              {formatFileSize(uploadedFile?.size)} • {uploadedFile?.type || 'Unknown format'}
            </p>
            <p className="text-sm text-muted-foreground">
              Uploaded on {new Date()?.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric', 
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-success rounded-full"></div>
            <span className="text-sm font-medium text-success">Ready</span>
          </div>
        </div>
        {isProcessing && (
          <div className="mt-4 p-4 bg-accent/5 border border-accent/20 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="animate-spin">
                <Icon name="Loader2" size={20} className="text-accent" />
              </div>
              <div>
                <p className="font-medium text-foreground">Processing Image...</p>
                <p className="text-sm text-muted-foreground">AI analysis in progress</p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-card border-2 border-border rounded-lg p-6">
      <div className="mb-6">
        <h3 className="text-lg font-heading font-semibold text-foreground mb-2">Upload Mammogram Image</h3>
        <p className="text-sm text-muted-foreground">
          Upload a mammogram image for AI-powered breast cancer analysis
        </p>
      </div>

      {/* Upload Zone */}
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-8 text-center medical-hover cursor-pointer
          ${isDragOver 
            ? 'border-primary bg-primary/5' :'border-border hover:border-primary/50 hover:bg-muted/30'
          }
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleBrowseClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".dcm,.jpg,.jpeg,.png,.tiff"
          onChange={handleFileInputChange}
          className="hidden"
          disabled={isProcessing}
        />

        <div className="space-y-4">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
            <Icon name="Upload" size={32} className="text-primary" />
          </div>
          
          <div>
            <p className="text-lg font-medium text-foreground mb-2">
              Drag and drop your mammogram here
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              or click to browse files
            </p>
            
            <Button
              variant="outline"
              iconName="FolderOpen"
              iconPosition="left"
              disabled={isProcessing}
            >
              Browse Files
            </Button>
          </div>
        </div>
      </div>

      {/* File Requirements */}
      <div className="mt-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <Icon name="FileType" size={16} className="text-primary" />
              <span className="text-sm font-medium text-foreground">Supported Formats</span>
            </div>
            <p className="text-sm text-muted-foreground">
              DICOM (.dcm), JPEG (.jpg, .jpeg), PNG (.png), TIFF (.tiff)
            </p>
          </div>
          
          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <Icon name="HardDrive" size={16} className="text-primary" />
              <span className="text-sm font-medium text-foreground">File Size Limit</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Maximum file size: {maxFileSize}
            </p>
          </div>
        </div>

        {/* Security Notice */}
        <div className="p-4 bg-accent/5 border border-accent/20 rounded-lg">
          <div className="flex items-start space-x-3">
            <Icon name="Shield" size={20} className="text-accent mt-0.5" />
            <div>
              <p className="text-sm font-medium text-foreground mb-1">HIPAA Compliant Upload</p>
              <p className="text-sm text-muted-foreground">
                All uploaded images are encrypted and stored securely in compliance with healthcare privacy regulations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageUploadZone;