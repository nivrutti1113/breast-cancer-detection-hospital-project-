import React, { useState } from 'react';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const PatientSearch = ({ onPatientSelect = () => {} }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const mockPatients = [
    { id: 'P-12345', name: 'Maria Rodriguez', age: 52, mrn: 'MRN-789456', lastVisit: '2025-01-08' },
    { id: 'P-12346', name: 'Jennifer Smith', age: 45, mrn: 'MRN-789457', lastVisit: '2025-01-07' },
    { id: 'P-12347', name: 'Lisa Johnson', age: 58, mrn: 'MRN-789458', lastVisit: '2025-01-06' },
    { id: 'P-12348', name: 'Sarah Davis', age: 41, mrn: 'MRN-789459', lastVisit: '2025-01-05' },
    { id: 'P-12349', name: 'Emily Wilson', age: 49, mrn: 'MRN-789460', lastVisit: '2025-01-04' }
  ];

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (query?.length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    // Simulate API call
    setTimeout(() => {
      const filtered = mockPatients?.filter(patient =>
        patient?.name?.toLowerCase()?.includes(query?.toLowerCase()) ||
        patient?.mrn?.toLowerCase()?.includes(query?.toLowerCase()) ||
        patient?.id?.toLowerCase()?.includes(query?.toLowerCase())
      );
      setSearchResults(filtered);
      setIsSearching(false);
    }, 300);
  };

  const handlePatientSelect = (patient) => {
    onPatientSelect(patient);
    setSearchQuery('');
    setSearchResults([]);
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4 medical-shadow">
      <div className="mb-4">
        <h3 className="text-lg font-heading font-semibold text-foreground mb-2">Patient Search</h3>
        <Input
          type="search"
          placeholder="Search by name, MRN, or ID..."
          value={searchQuery}
          onChange={(e) => handleSearch(e?.target?.value)}
          className="w-full"
        />
      </div>
      {isSearching && (
        <div className="flex items-center justify-center py-4">
          <Icon name="Loader2" size={20} className="animate-spin text-muted-foreground" />
          <span className="ml-2 text-sm text-muted-foreground">Searching...</span>
        </div>
      )}
      {searchResults?.length > 0 && (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {searchResults?.map((patient) => (
            <button
              key={patient?.id}
              onClick={() => handlePatientSelect(patient)}
              className="w-full p-3 text-left bg-muted/50 hover:bg-muted rounded-lg medical-transition"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium text-foreground">{patient?.name}</span>
                <span className="text-xs text-muted-foreground">{patient?.id}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Age {patient?.age} • {patient?.mrn}</span>
                <span>Last visit: {patient?.lastVisit}</span>
              </div>
            </button>
          ))}
        </div>
      )}
      {searchQuery?.length >= 2 && searchResults?.length === 0 && !isSearching && (
        <div className="text-center py-4">
          <Icon name="Search" size={32} className="text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No patients found</p>
        </div>
      )}
      <div className="mt-4 pt-4 border-t border-border">
        <Button variant="outline" size="sm" className="w-full" iconName="Plus" iconPosition="left">
          Add New Patient
        </Button>
      </div>
    </div>
  );
};

export default PatientSearch;