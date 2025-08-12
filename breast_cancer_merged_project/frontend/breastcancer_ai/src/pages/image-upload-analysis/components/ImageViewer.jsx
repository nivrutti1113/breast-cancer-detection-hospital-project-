import React, { useState, useRef, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ImageViewer = ({ imageFile, isProcessing = false }) => {
  const [imageUrl, setImageUrl] = useState(null);
  const [zoom, setZoom] = useState(100);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [isPanning, setIsPanning] = useState(false);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [lastPanPoint, setLastPanPoint] = useState({ x: 0, y: 0 });
  const [measurements, setMeasurements] = useState([]);
  const [isMeasuring, setIsMeasuring] = useState(false);
  const imageRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (imageFile) {
      const url = URL.createObjectURL(imageFile);
      setImageUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [imageFile]);

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 25, 400));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 25, 25));
  };

  const handleResetView = () => {
    setZoom(100);
    setBrightness(100);
    setContrast(100);
    setPanOffset({ x: 0, y: 0 });
  };

  const handleMouseDown = (e) => {
    if (isMeasuring) return;
    setIsPanning(true);
    setLastPanPoint({ x: e?.clientX, y: e?.clientY });
  };

  const handleMouseMove = (e) => {
    if (!isPanning) return;
    
    const deltaX = e?.clientX - lastPanPoint?.x;
    const deltaY = e?.clientY - lastPanPoint?.y;
    
    setPanOffset(prev => ({
      x: prev?.x + deltaX,
      y: prev?.y + deltaY
    }));
    
    setLastPanPoint({ x: e?.clientX, y: e?.clientY });
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  const toggleMeasurement = () => {
    setIsMeasuring(!isMeasuring);
  };

  const imageStyle = {
    transform: `scale(${zoom / 100}) translate(${panOffset?.x}px, ${panOffset?.y}px)`,
    filter: `brightness(${brightness}%) contrast(${contrast}%)`,
    cursor: isPanning ? 'grabbing' : isMeasuring ? 'crosshair' : 'grab'
  };

  if (!imageFile) {
    return (
      <div className="bg-card border border-border rounded-lg h-full flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
            <Icon name="ImageOff" size={32} className="text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium text-foreground">No Image Selected</p>
            <p className="text-sm text-muted-foreground">Upload a mammogram to view it here</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg h-full flex flex-col">
      {/* Viewer Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div>
          <h3 className="font-heading font-semibold text-foreground">Image Viewer</h3>
          <p className="text-sm text-muted-foreground">{imageFile?.name}</p>
        </div>
        
        {isProcessing && (
          <div className="flex items-center space-x-2">
            <div className="animate-spin">
              <Icon name="Loader2" size={16} className="text-accent" />
            </div>
            <span className="text-sm font-medium text-accent">Processing...</span>
          </div>
        )}
      </div>
      {/* Viewer Controls */}
      <div className="flex items-center justify-between p-3 border-b border-border bg-muted/30">
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            iconName="ZoomIn"
            onClick={handleZoomIn}
            disabled={zoom >= 400}
          />
          <Button
            variant="outline"
            size="sm"
            iconName="ZoomOut"
            onClick={handleZoomOut}
            disabled={zoom <= 25}
          />
          <span className="text-sm font-medium text-foreground px-2">
            {zoom}%
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant={isMeasuring ? "default" : "outline"}
            size="sm"
            iconName="Ruler"
            onClick={toggleMeasurement}
          >
            Measure
          </Button>
          <Button
            variant="outline"
            size="sm"
            iconName="RotateCcw"
            onClick={handleResetView}
          >
            Reset
          </Button>
        </div>
      </div>
      {/* Image Container */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-hidden bg-black relative"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {imageUrl && (
          <div className="w-full h-full flex items-center justify-center">
            <img
              ref={imageRef}
              src={imageUrl}
              alt="Mammogram"
              className="max-w-none medical-transition select-none"
              style={imageStyle}
              draggable={false}
            />
          </div>
        )}

        {/* Processing Overlay */}
        {isProcessing && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <div className="bg-card p-6 rounded-lg text-center space-y-4">
              <div className="animate-spin mx-auto">
                <Icon name="Loader2" size={32} className="text-accent" />
              </div>
              <div>
                <p className="font-medium text-foreground">AI Analysis in Progress</p>
                <p className="text-sm text-muted-foreground">Processing mammogram image...</p>
              </div>
            </div>
          </div>
        )}
      </div>
      {/* Image Controls Panel */}
      <div className="p-4 border-t border-border space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Brightness: {brightness}%
            </label>
            <input
              type="range"
              min="50"
              max="150"
              value={brightness}
              onChange={(e) => setBrightness(Number(e?.target?.value))}
              className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Contrast: {contrast}%
            </label>
            <input
              type="range"
              min="50"
              max="150"
              value={contrast}
              onChange={(e) => setContrast(Number(e?.target?.value))}
              className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        {/* Image Info */}
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Format: {imageFile?.type || 'Unknown'}</span>
          <span>Size: {(imageFile?.size / (1024 * 1024))?.toFixed(2)} MB</span>
        </div>
      </div>
    </div>
  );
};

export default ImageViewer;