import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const PatientFilters = ({ 
  filters = {}, 
  onFiltersChange = () => {},
  onClearFilters = () => {},
  onExportData = () => {}
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const riskLevelOptions = [
    { value: '', label: 'All Risk Levels' },
    { value: 'low', label: 'Low Risk' },
    { value: 'moderate', label: 'Moderate Risk' },
    { value: 'high', label: 'High Risk' }
  ];

  const predictionTypeOptions = [
    { value: '', label: 'All Results' },
    { value: 'normal', label: 'Normal' },
    { value: 'benign', label: 'Benign' },
    { value: 'malignant', label: 'Malignant' },
    { value: 'pending', label: 'Pending Analysis' }
  ];

  const physicianOptions = [
    { value: '', label: 'All Physicians' },
    { value: 'dr-smith', label: 'Dr. Sarah Smith' },
    { value: 'dr-johnson', label: 'Dr. Michael Johnson' },
    { value: 'dr-williams', label: 'Dr. Emily Williams' },
    { value: 'dr-brown', label: 'Dr. David Brown' },
    { value: 'dr-davis', label: 'Dr. Lisa Davis' }
  ];

  const ageRangeOptions = [
    { value: '', label: 'All Ages' },
    { value: '18-30', label: '18-30 years' },
    { value: '31-40', label: '31-40 years' },
    { value: '41-50', label: '41-50 years' },
    { value: '51-60', label: '51-60 years' },
    { value: '61-70', label: '61-70 years' },
    { value: '71+', label: '71+ years' }
  ];

  const handleFilterChange = (key, value) => {
    onFiltersChange({
      ...filters,
      [key]: value
    });
  };

  const hasActiveFilters = Object.values(filters)?.some(value => value && value !== '');

  return (
    <div className="bg-card rounded-lg border border-border medical-shadow p-6 mb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <Icon name="Filter" size={20} className="text-primary" />
          <h3 className="text-lg font-heading font-semibold text-foreground">Patient Filters</h3>
          {hasActiveFilters && (
            <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
              Active
            </span>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            iconName="Download"
            iconPosition="left"
            onClick={onExportData}
          >
            Export Data
          </Button>
          <Button
            variant="ghost"
            size="sm"
            iconName={isExpanded ? "ChevronUp" : "ChevronDown"}
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? 'Less Filters' : 'More Filters'}
          </Button>
        </div>
      </div>
      {/* Basic Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <Input
          type="search"
          placeholder="Search by name, ID, or MRN..."
          value={filters?.search || ''}
          onChange={(e) => handleFilterChange('search', e?.target?.value)}
          className="col-span-1 md:col-span-2"
        />
        
        <Select
          placeholder="Risk Level"
          options={riskLevelOptions}
          value={filters?.riskLevel || ''}
          onChange={(value) => handleFilterChange('riskLevel', value)}
        />

        <Select
          placeholder="Recent Result"
          options={predictionTypeOptions}
          value={filters?.predictionType || ''}
          onChange={(value) => handleFilterChange('predictionType', value)}
        />
      </div>
      {/* Advanced Filters */}
      {isExpanded && (
        <div className="border-t border-border pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <Input
              type="date"
              label="Scan Date From"
              value={filters?.dateFrom || ''}
              onChange={(e) => handleFilterChange('dateFrom', e?.target?.value)}
            />

            <Input
              type="date"
              label="Scan Date To"
              value={filters?.dateTo || ''}
              onChange={(e) => handleFilterChange('dateTo', e?.target?.value)}
            />

            <Select
              label="Referring Physician"
              placeholder="Select physician"
              options={physicianOptions}
              value={filters?.physician || ''}
              onChange={(value) => handleFilterChange('physician', value)}
              searchable
            />

            <Select
              label="Age Range"
              placeholder="Select age range"
              options={ageRangeOptions}
              value={filters?.ageRange || ''}
              onChange={(value) => handleFilterChange('ageRange', value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Input
              type="number"
              label="Min Confidence %"
              placeholder="0"
              min="0"
              max="100"
              value={filters?.minConfidence || ''}
              onChange={(e) => handleFilterChange('minConfidence', e?.target?.value)}
            />

            <Input
              type="number"
              label="Max Confidence %"
              placeholder="100"
              min="0"
              max="100"
              value={filters?.maxConfidence || ''}
              onChange={(e) => handleFilterChange('maxConfidence', e?.target?.value)}
            />

            <div className="flex items-end">
              <Button
                variant="outline"
                size="default"
                iconName="RotateCcw"
                iconPosition="left"
                onClick={onClearFilters}
                disabled={!hasActiveFilters}
                className="w-full"
              >
                Clear All Filters
              </Button>
            </div>
          </div>
        </div>
      )}
      {/* Quick Filter Tags */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-border">
          {filters?.search && (
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
              Search: "{filters?.search}"
              <button
                onClick={() => handleFilterChange('search', '')}
                className="hover:bg-primary/20 rounded-full p-0.5"
              >
                <Icon name="X" size={12} />
              </button>
            </span>
          )}
          {filters?.riskLevel && (
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-warning/10 text-warning rounded-full text-sm">
              Risk: {riskLevelOptions?.find(opt => opt?.value === filters?.riskLevel)?.label}
              <button
                onClick={() => handleFilterChange('riskLevel', '')}
                className="hover:bg-warning/20 rounded-full p-0.5"
              >
                <Icon name="X" size={12} />
              </button>
            </span>
          )}
          {filters?.predictionType && (
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-accent/10 text-accent rounded-full text-sm">
              Result: {predictionTypeOptions?.find(opt => opt?.value === filters?.predictionType)?.label}
              <button
                onClick={() => handleFilterChange('predictionType', '')}
                className="hover:bg-accent/20 rounded-full p-0.5"
              >
                <Icon name="X" size={12} />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default PatientFilters;