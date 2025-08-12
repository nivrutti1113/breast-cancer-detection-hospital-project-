import React, { useState, useMemo } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const PatientTable = ({ 
  patients = [], 
  onPatientSelect = () => {}, 
  onViewDetails = () => {},
  onScheduleFollowup = () => {},
  onGenerateReport = () => {},
  selectedPatients = [],
  onPatientToggle = () => {},
  sortConfig = { key: null, direction: 'asc' },
  onSort = () => {}
}) => {
  const [hoveredRow, setHoveredRow] = useState(null);

  const getRiskLevelColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'high': return 'text-error bg-error/10 border-error/20';
      case 'moderate': return 'text-warning bg-warning/10 border-warning/20';
      case 'low': return 'text-success bg-success/10 border-success/20';
      default: return 'text-muted-foreground bg-muted border-border';
    }
  };

  const getPredictionColor = (result) => {
    switch (result?.toLowerCase()) {
      case 'malignant': return 'text-error bg-error/10';
      case 'benign': return 'text-warning bg-warning/10';
      case 'normal': return 'text-success bg-success/10';
      case 'pending': return 'text-accent bg-accent/10';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const getSortIcon = (columnKey) => {
    if (sortConfig?.key !== columnKey) {
      return <Icon name="ArrowUpDown" size={14} className="text-muted-foreground" />;
    }
    return sortConfig?.direction === 'asc' 
      ? <Icon name="ArrowUp" size={14} className="text-primary" />
      : <Icon name="ArrowDown" size={14} className="text-primary" />;
  };

  const handleSort = (key) => {
    onSort(key);
  };

  const formatDate = (dateString) => {
    return new Date(dateString)?.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const isSelected = (patientId) => selectedPatients?.includes(patientId);

  const sortedPatients = useMemo(() => {
    if (!sortConfig?.key) return patients;
    
    return [...patients]?.sort((a, b) => {
      const aValue = a?.[sortConfig?.key];
      const bValue = b?.[sortConfig?.key];
      
      if (aValue < bValue) return sortConfig?.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig?.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [patients, sortConfig]);

  return (
    <div className="bg-card rounded-lg border border-border medical-shadow overflow-hidden">
      {/* Table Header */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted/50 border-b border-border">
            <tr>
              <th className="w-12 px-4 py-3 text-left">
                <input
                  type="checkbox"
                  className="rounded border-border"
                  checked={selectedPatients?.length === patients?.length && patients?.length > 0}
                  onChange={(e) => {
                    if (e?.target?.checked) {
                      patients?.forEach(patient => onPatientToggle(patient?.id, true));
                    } else {
                      selectedPatients?.forEach(id => onPatientToggle(id, false));
                    }
                  }}
                />
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('patientId')}
                  className="flex items-center space-x-2 text-sm font-medium text-foreground hover:text-primary medical-hover"
                >
                  <span>Patient ID</span>
                  {getSortIcon('patientId')}
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('name')}
                  className="flex items-center space-x-2 text-sm font-medium text-foreground hover:text-primary medical-hover"
                >
                  <span>Name</span>
                  {getSortIcon('name')}
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('age')}
                  className="flex items-center space-x-2 text-sm font-medium text-foreground hover:text-primary medical-hover"
                >
                  <span>Age</span>
                  {getSortIcon('age')}
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('lastScanDate')}
                  className="flex items-center space-x-2 text-sm font-medium text-foreground hover:text-primary medical-hover"
                >
                  <span>Last Scan</span>
                  {getSortIcon('lastScanDate')}
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('riskLevel')}
                  className="flex items-center space-x-2 text-sm font-medium text-foreground hover:text-primary medical-hover"
                >
                  <span>Risk Level</span>
                  {getSortIcon('riskLevel')}
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <span className="text-sm font-medium text-foreground">Recent Result</span>
              </th>
              <th className="px-4 py-3 text-left">
                <span className="text-sm font-medium text-foreground">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sortedPatients?.map((patient) => (
              <tr
                key={patient?.id}
                className={`hover:bg-muted/30 medical-hover cursor-pointer ${
                  isSelected(patient?.id) ? 'bg-primary/5' : ''
                }`}
                onMouseEnter={() => setHoveredRow(patient?.id)}
                onMouseLeave={() => setHoveredRow(null)}
                onClick={() => onPatientSelect(patient)}
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    className="rounded border-border"
                    checked={isSelected(patient?.id)}
                    onChange={(e) => {
                      e?.stopPropagation();
                      onPatientToggle(patient?.id, e?.target?.checked);
                    }}
                  />
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm font-mono text-primary">{patient?.patientId}</span>
                </td>
                <td className="px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">{patient?.name}</p>
                    <p className="text-xs text-muted-foreground">{patient?.mrn}</p>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-foreground">{patient?.age}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-foreground">{formatDate(patient?.lastScanDate)}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getRiskLevelColor(patient?.riskLevel)}`}>
                    {patient?.riskLevel}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPredictionColor(patient?.recentResult)}`}>
                      {patient?.recentResult}
                    </span>
                    {patient?.confidence && (
                      <span className="text-xs text-muted-foreground">
                        {patient?.confidence}%
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center space-x-1">
                    <Button
                      variant="ghost"
                      size="xs"
                      iconName="Eye"
                      onClick={(e) => {
                        e?.stopPropagation();
                        onViewDetails(patient);
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    />
                    <Button
                      variant="ghost"
                      size="xs"
                      iconName="Calendar"
                      onClick={(e) => {
                        e?.stopPropagation();
                        onScheduleFollowup(patient);
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    />
                    <Button
                      variant="ghost"
                      size="xs"
                      iconName="FileText"
                      onClick={(e) => {
                        e?.stopPropagation();
                        onGenerateReport(patient);
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Empty State */}
      {patients?.length === 0 && (
        <div className="p-12 text-center">
          <Icon name="Users" size={48} className="text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-heading font-medium text-foreground mb-2">No patients found</h3>
          <p className="text-muted-foreground">Try adjusting your search criteria or filters.</p>
        </div>
      )}
    </div>
  );
};

export default PatientTable;