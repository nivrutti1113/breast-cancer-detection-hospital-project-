import React, { useState, useRef, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';
import Button from '../../../components/ui/Button';

const MammogramViewer = ({ 
  imageData = null, 
  heatmapData = null, 
  onRegionClick = () => {},
  onAnnotationAdd = () => {}
}) => {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panPosition, setPanPosition] = useState({ x: 0, y: 0 });
  const [heatmapOpacity, setHeatmapOpacity] = useState(0.6);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [isAnnotating, setIsAnnotating] = useState(false);
  const [annotations, setAnnotations] = useState([]);
  const viewerRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const mockImageData = imageData || {
    id: 'IMG-12345',
    patientId: 'P-12345',
    url: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=600&fit=crop',
    type: 'Mammogram - MLO View',
    captureDate: '2025-01-08',
    technician: 'Tech-001',
    quality: 'Excellent'
  };

  const mockHeatmapData = heatmapData || {
    regions: [
      { id: 1, x: 45, y: 30, width: 15, height: 12, intensity: 0.85, classification: 'suspicious', confidence: 0.92 },
      { id: 2, x: 25, y: 55, width: 8, height: 10, intensity: 0.65, classification: 'benign', confidence: 0.78 },
      { id: 3, x: 70, y: 40, width: 12, height: 8, intensity: 0.45, classification: 'normal', confidence: 0.88 }
    ]
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.25, 0.5));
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

  const handleRegionClick = (region) => {
    setSelectedRegion(region);
    onRegionClick(region);
  };

  const handleImageClick = (e) => {
    if (!isAnnotating) return;
    
    const rect = e?.currentTarget?.getBoundingClientRect();
    const x = ((e?.clientX - rect?.left) / rect?.width) * 100;
    const y = ((e?.clientY - rect?.top) / rect?.height) * 100;
    
    const newAnnotation = {
      id: Date.now(),
      x,
      y,
      note: '',
      timestamp: new Date()?.toISOString()
    };
    
    setAnnotations(prev => [...prev, newAnnotation]);
    onAnnotationAdd(newAnnotation);
    setIsAnnotating(false);
  };

  const getRegionColor = (classification) => {
    switch (classification) {
      case 'suspicious': return 'rgba(220, 38, 38, 0.8)';
      case 'benign': return 'rgba(251, 191, 36, 0.8)';
      case 'normal': return 'rgba(34, 197, 94, 0.8)';
      default: return 'rgba(59, 130, 246, 0.8)';
    }
  };

  useEffect(() => {
    const handleGlobalMouseMove = (e) => handleMouseMove(e);
    const handleGlobalMouseUp = () => handleMouseUp();

    if (isDragging) {
      document.addEventListener('mousemove', handleGlobalMouseMove);
      document.addEventListener('mouseup', handleGlobalMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isDragging, dragStart]);

  return (
    <div className="h-full bg-card border border-border rounded-lg medical-shadow overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-muted/30">
        <div>
          <h3 className="font-heading font-semibold text-foreground">{mockImageData?.type}</h3>
          <p className="text-sm text-muted-foreground">Patient: {mockImageData?.patientId} • {mockImageData?.captureDate}</p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-muted-foreground">Quality:</span>
          <span className="px-2 py-1 bg-success/10 text-success rounded-full text-xs font-medium">
            {mockImageData?.quality}
          </span>
        </div>
      </div>
      {/* Controls */}
      <div className="flex items-center justify-between p-3 border-b border-border bg-muted/20">
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={handleZoomOut} disabled={zoomLevel <= 0.5}>
            <Icon name="ZoomOut" size={16} />
          </Button>
          <span className="text-sm font-medium text-foreground min-w-[60px] text-center">
            {Math.round(zoomLevel * 100)}%
          </span>
          <Button variant="outline" size="sm" onClick={handleZoomIn} disabled={zoomLevel >= 3}>
            <Icon name="ZoomIn" size={16} />
          </Button>
          <Button variant="outline" size="sm" onClick={handleResetView}>
            <Icon name="RotateCcw" size={16} />
          </Button>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <label className="text-sm text-muted-foreground">Heatmap:</label>
            <Button
              variant={showHeatmap ? "default" : "outline"}
              size="sm"
              onClick={() => setShowHeatmap(!showHeatmap)}
            >
              <Icon name={showHeatmap ? "Eye" : "EyeOff"} size={16} />
            </Button>
          </div>
          
          {showHeatmap && (
            <div className="flex items-center space-x-2">
              <label className="text-sm text-muted-foreground">Opacity:</label>
              <input
                type="range"
                min="0.1"
                max="1"
                step="0.1"
                value={heatmapOpacity}
                onChange={(e) => setHeatmapOpacity(parseFloat(e?.target?.value))}
                className="w-20"
              />
            </div>
          )}

          <Button
            variant={isAnnotating ? "default" : "outline"}
            size="sm"
            onClick={() => setIsAnnotating(!isAnnotating)}
          >
            <Icon name="Edit3" size={16} />
          </Button>
        </div>
      </div>
      {/* Image Viewer */}
      <div 
        ref={viewerRef}
        className="relative flex-1 overflow-hidden bg-slate-900 cursor-move"
        onMouseDown={handleMouseDown}
        style={{ cursor: isAnnotating ? 'crosshair' : isDragging ? 'grabbing' : 'grab' }}
      >
        <div
          className="relative"
          style={{
            transform: `translate(${panPosition?.x}px, ${panPosition?.y}px) scale(${zoomLevel})`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 0.2s ease-out'
          }}
          onClick={handleImageClick}
        >
          <Image
            src={mockImageData?.url}
            alt={mockImageData?.type}
            className="w-full h-auto max-w-none select-none"
            draggable={false}
          />

          {/* Heatmap Overlay */}
          {showHeatmap && (
            <div className="absolute inset-0">
              {mockHeatmapData?.regions?.map((region) => (
                <div
                  key={region?.id}
                  className="absolute border-2 cursor-pointer medical-hover"
                  style={{
                    left: `${region?.x}%`,
                    top: `${region?.y}%`,
                    width: `${region?.width}%`,
                    height: `${region?.height}%`,
                    backgroundColor: getRegionColor(region?.classification),
                    borderColor: selectedRegion?.id === region?.id ? '#ffffff' : 'transparent',
                    opacity: heatmapOpacity * region?.intensity
                  }}
                  onClick={(e) => {
                    e?.stopPropagation();
                    handleRegionClick(region);
                  }}
                  title={`${region?.classification} - ${Math.round(region?.confidence * 100)}% confidence`}
                />
              ))}
            </div>
          )}

          {/* Annotations */}
          {annotations?.map((annotation) => (
            <div
              key={annotation?.id}
              className="absolute w-3 h-3 bg-accent border-2 border-white rounded-full cursor-pointer"
              style={{
                left: `${annotation?.x}%`,
                top: `${annotation?.y}%`,
                transform: 'translate(-50%, -50%)'
              }}
              title={`Annotation ${annotation?.id}`}
            />
          ))}
        </div>
      </div>
      {/* Selected Region Info */}
      {selectedRegion && (
        <div className="p-4 border-t border-border bg-muted/30">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-heading font-medium text-foreground">Region Analysis</h4>
            <Button variant="ghost" size="sm" onClick={() => setSelectedRegion(null)}>
              <Icon name="X" size={16} />
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Classification</p>
              <p className="font-medium text-foreground capitalize">{selectedRegion?.classification}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Confidence</p>
              <p className="font-medium text-foreground">{Math.round(selectedRegion?.confidence * 100)}%</p>
            </div>
            <div>
              <p className="text-muted-foreground">Intensity</p>
              <p className="font-medium text-foreground">{Math.round(selectedRegion?.intensity * 100)}%</p>
            </div>
          </div>
        </div>
      )}
      {/* Instructions */}
      {isAnnotating && (
        <div className="p-3 bg-accent/10 border-t border-border">
          <p className="text-sm text-accent flex items-center">
            <Icon name="Info" size={16} className="mr-2" />
            Click on the image to add annotations
          </p>
        </div>
      )}
    </div>
  );
};

export default MammogramViewer;