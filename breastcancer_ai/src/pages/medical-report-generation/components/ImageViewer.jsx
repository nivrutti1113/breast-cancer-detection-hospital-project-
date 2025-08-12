import React, { useState, useRef, useEffect } from 'react';

import Image from '../../../components/AppImage';
import Button from '../../../components/ui/Button';

const ImageViewer = ({ 
  imageData = null, 
  aiAnalysis = null, 
  onAnnotationAdd = () => {},
  showOverlays = true,
  onOverlayToggle = () => {}
}) => {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panPosition, setPanPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [annotations, setAnnotations] = useState([]);
  const [isAnnotating, setIsAnnotating] = useState(false);
  const imageRef = useRef(null);
  const containerRef = useRef(null);

  const mockImageData = imageData || {
    id: 'IMG-2025-001',
    patientId: 'P-12345',
    filename: 'mammogram_2025_01_11.dcm',
    uploadDate: '2025-01-11T08:30:00Z',
    imageUrl: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=600&fit=crop',
    metadata: {
      studyDate: '2025-01-11',
      modality: 'MG',
      bodyPart: 'BREAST',
      view: 'MLO',
      laterality: 'L'
    }
  };

  const mockAiAnalysis = aiAnalysis || {
    prediction: 'Benign',
    confidence: 0.94,
    riskScore: 0.23,
    findings: [
      { type: 'mass', location: { x: 45, y: 60 }, confidence: 0.89, description: 'Well-circumscribed mass' },
      { type: 'calcification', location: { x: 30, y: 40 }, confidence: 0.76, description: 'Scattered microcalcifications' }
    ],
    heatmapOverlay: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=600&fit=crop&overlay=heatmap'
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev * 1.2, 5));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev / 1.2, 0.5));
  };

  const handleResetView = () => {
    setZoomLevel(1);
    setPanPosition({ x: 0, y: 0 });
  };

  const handleMouseDown = (e) => {
    if (isAnnotating) return;
    setIsDragging(true);
    setDragStart({
      x: e?.clientX - panPosition?.x,
      y: e?.clientY - panPosition?.y
    });
  };

  const handleMouseMove = (e) => {
    if (!isDragging || isAnnotating) return;
    setPanPosition({
      x: e?.clientX - dragStart?.x,
      y: e?.clientY - dragStart?.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleImageClick = (e) => {
    if (!isAnnotating) return;
    
    const rect = imageRef?.current?.getBoundingClientRect();
    const x = ((e?.clientX - rect?.left) / rect?.width) * 100;
    const y = ((e?.clientY - rect?.top) / rect?.height) * 100;
    
    const newAnnotation = {
      id: Date.now(),
      x,
      y,
      type: 'manual',
      description: 'Manual annotation',
      timestamp: new Date()?.toISOString()
    };
    
    setAnnotations(prev => [...prev, newAnnotation]);
    onAnnotationAdd(newAnnotation);
    setIsAnnotating(false);
  };

  useEffect(() => {
    const container = containerRef?.current;
    if (!container) return;

    container?.addEventListener('mousemove', handleMouseMove);
    container?.addEventListener('mouseup', handleMouseUp);
    container?.addEventListener('mouseleave', handleMouseUp);

    return () => {
      container?.removeEventListener('mousemove', handleMouseMove);
      container?.removeEventListener('mouseup', handleMouseUp);
      container?.removeEventListener('mouseleave', handleMouseUp);
    };
  }, [isDragging, dragStart]);

  const getFindingColor = (type) => {
    switch (type) {
      case 'mass': return 'border-error bg-error/20';
      case 'calcification': return 'border-warning bg-warning/20';
      case 'asymmetry': return 'border-accent bg-accent/20';
      default: return 'border-primary bg-primary/20';
    }
  };

  return (
    <div className="h-full flex flex-col bg-card">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div>
          <h3 className="font-heading font-semibold text-foreground">Image Analysis</h3>
          <p className="text-sm text-muted-foreground">
            {mockImageData?.metadata?.modality} • {mockImageData?.metadata?.view} • {mockImageData?.metadata?.laterality}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            iconName={showOverlays ? "EyeOff" : "Eye"}
            iconPosition="left"
            onClick={onOverlayToggle}
          >
            {showOverlays ? 'Hide' : 'Show'} AI
          </Button>
          <Button
            variant={isAnnotating ? "default" : "outline"}
            size="sm"
            iconName="Edit3"
            iconPosition="left"
            onClick={() => setIsAnnotating(!isAnnotating)}
          >
            Annotate
          </Button>
        </div>
      </div>
      {/* Toolbar */}
      <div className="flex items-center justify-between p-3 bg-muted/30 border-b border-border">
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            iconName="ZoomIn"
            onClick={handleZoomIn}
            disabled={zoomLevel >= 5}
          />
          <Button
            variant="ghost"
            size="sm"
            iconName="ZoomOut"
            onClick={handleZoomOut}
            disabled={zoomLevel <= 0.5}
          />
          <Button
            variant="ghost"
            size="sm"
            iconName="RotateCcw"
            onClick={handleResetView}
          />
          <span className="text-sm text-muted-foreground px-2">
            {Math.round(zoomLevel * 100)}%
          </span>
        </div>
        
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-error rounded-full"></div>
            <span className="text-muted-foreground">Mass</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-warning rounded-full"></div>
            <span className="text-muted-foreground">Calcification</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-accent rounded-full"></div>
            <span className="text-muted-foreground">Asymmetry</span>
          </div>
        </div>
      </div>
      {/* Image Container */}
      <div 
        ref={containerRef}
        className="flex-1 relative overflow-hidden bg-slate-900 cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
      >
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            transform: `translate(${panPosition?.x}px, ${panPosition?.y}px) scale(${zoomLevel})`,
            transformOrigin: 'center center'
          }}
        >
          <div className="relative">
            <Image
              ref={imageRef}
              src={mockImageData?.imageUrl}
              alt={`Mammogram ${mockImageData?.metadata?.view} view`}
              className="max-w-full max-h-full object-contain select-none"
              onClick={handleImageClick}
              style={{ cursor: isAnnotating ? 'crosshair' : 'inherit' }}
            />
            
            {/* AI Analysis Overlays */}
            {showOverlays && mockAiAnalysis?.findings?.map((finding, index) => (
              <div
                key={index}
                className={`absolute border-2 rounded-lg ${getFindingColor(finding?.type)}`}
                style={{
                  left: `${finding?.location?.x}%`,
                  top: `${finding?.location?.y}%`,
                  width: '40px',
                  height: '40px',
                  transform: 'translate(-50%, -50%)'
                }}
              >
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                  {finding?.type} ({Math.round(finding?.confidence * 100)}%)
                </div>
              </div>
            ))}

            {/* Manual Annotations */}
            {annotations?.map((annotation) => (
              <div
                key={annotation?.id}
                className="absolute w-4 h-4 bg-primary border-2 border-white rounded-full"
                style={{
                  left: `${annotation?.x}%`,
                  top: `${annotation?.y}%`,
                  transform: 'translate(-50%, -50%)'
                }}
              >
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded whitespace-nowrap">
                  Manual
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Instructions */}
        {isAnnotating && (
          <div className="absolute top-4 left-4 bg-primary text-primary-foreground px-3 py-2 rounded-lg text-sm">
            Click on the image to add annotations
          </div>
        )}
      </div>
      {/* AI Analysis Summary */}
      <div className="p-4 border-t border-border bg-muted/30">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-sm text-muted-foreground">Prediction</p>
            <p className={`font-semibold ${
              mockAiAnalysis?.prediction === 'Malignant' ? 'text-error' :
              mockAiAnalysis?.prediction === 'Benign'? 'text-success' : 'text-muted-foreground'
            }`}>
              {mockAiAnalysis?.prediction}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Confidence</p>
            <p className="font-semibold text-foreground">
              {Math.round(mockAiAnalysis?.confidence * 100)}%
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Risk Score</p>
            <p className="font-semibold text-foreground">
              {mockAiAnalysis?.riskScore?.toFixed(2)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageViewer;