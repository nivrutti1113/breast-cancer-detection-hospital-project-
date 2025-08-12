import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { patientService } from '../../services/patientService';
import Header from '../../components/ui/Header';
import PatientSidebar from '../../components/ui/PatientSidebar';
import PatientTable from './components/PatientTable';
import PatientFilters from './components/PatientFilters';
import PatientSummaryPanel from './components/PatientSummaryPanel';
import BulkActionsBar from './components/BulkActionsBar';
import PatientDetailsModal from './components/PatientDetailsModal';
import Button from '../../components/ui/Button';

const PatientRecordsManagement = () => {
  const navigate = useNavigate();
  const { user, hasRole, loading: authLoading } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedPatients, setSelectedPatients] = useState([]);
  const [filters, setFilters] = useState({});
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [modalPatient, setModalPatient] = useState(null);
  const [notificationCount, setNotificationCount] = useState(3);

  // State for Supabase data
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [summaryStats, setSummaryStats] = useState({
    totalPatients: 0,
    newThisMonth: 0,
    highRiskPatients: 0,
    pendingReviews: 0
  });

  // Check authentication
  useEffect(() => {
    if (!authLoading && (!user || !hasRole('healthcare'))) {
      navigate('/login');
    }
  }, [user, hasRole, authLoading, navigate]);

  // Load patients data
  useEffect(() => {
    if (user && hasRole('healthcare')) {
      loadPatients();
      loadStats();
    }
  }, [user, hasRole]);

  // Filter patients when filters or patients change
  useEffect(() => {
    applyFilters();
  }, [filters, patients]);

  const loadPatients = async () => {
    try {
      setLoading(true);
      setError(null);
      const patientsData = await patientService.getPatients();
      setPatients(patientsData);
    } catch (error) {
      console.error('Load patients error:', error);
      setError('Failed to load patients. Please try again.');
      setPatients([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const stats = await patientService.getPatientStats();
      setSummaryStats(stats);
    } catch (error) {
      console.error('Load stats error:', error);
      // Don't set error state here, just use default values
    }
  };

  const applyFilters = () => {
    if (!patients?.length) {
      setFilteredPatients([]);
      return;
    }

    let filtered = [...patients];

    if (filters?.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(patient => 
        patient?.name?.toLowerCase()?.includes(searchTerm) ||
        patient?.patientId?.toLowerCase()?.includes(searchTerm) ||
        patient?.mrn?.toLowerCase()?.includes(searchTerm)
      );
    }

    if (filters?.riskLevel) {
      filtered = filtered.filter(patient => patient?.riskLevel === filters.riskLevel);
    }

    if (filters?.predictionType) {
      filtered = filtered.filter(patient => patient?.recentResult === filters.predictionType);
    }

    if (filters?.dateFrom) {
      filtered = filtered.filter(patient => 
        new Date(patient.lastScanDate) >= new Date(filters.dateFrom)
      );
    }

    if (filters?.dateTo) {
      filtered = filtered.filter(patient => 
        new Date(patient.lastScanDate) <= new Date(filters.dateTo)
      );
    }

    if (filters?.ageRange) {
      const [minAge, maxAge] = filters.ageRange.split('-').map(age => 
        age === '71+' ? [71, 150] : age?.includes('+') ? [parseInt(age), 150] : [parseInt(age)]
      ).flat();
      
      filtered = filtered.filter(patient => {
        const age = patient?.age;
        return maxAge ? age >= minAge && age <= maxAge : age >= minAge;
      });
    }

    if (filters?.minConfidence) {
      filtered = filtered.filter(patient => 
        patient?.confidence && patient.confidence >= parseInt(filters.minConfidence)
      );
    }

    if (filters?.maxConfidence) {
      filtered = filtered.filter(patient => 
        patient?.confidence && patient.confidence <= parseInt(filters.maxConfidence)
      );
    }

    setFilteredPatients(filtered);
  };

  const handlePatientSelect = (patient) => {
    setSelectedPatient(patient);
    setIsSidebarOpen(true);
  };

  const handlePatientToggle = (patientId, isSelected) => {
    if (isSelected) {
      setSelectedPatients(prev => [...prev, patientId]);
    } else {
      setSelectedPatients(prev => prev?.filter(id => id !== patientId));
    }
  };

  const handleSort = (key) => {
    setSortConfig(prevConfig => ({
      key,
      direction: prevConfig?.key === key && prevConfig?.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleViewDetails = (patient) => {
    setModalPatient(patient);
    setIsDetailsModalOpen(true);
  };

  const handleScheduleFollowup = (patient) => {
    console.log('Schedule follow-up for:', patient?.name);
    // TODO: Implement scheduling logic with Supabase
  };

  const handleGenerateReport = (patient) => {
    navigate('/medical-report-generation', { state: { patient } });
  };

  const handleBulkExport = async (format) => {
    console.log(`Exporting ${selectedPatients?.length} patients as ${format}`);
    // TODO: Implement bulk export logic
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate export
  };

  const handleBulkSchedule = () => {
    console.log('Bulk schedule for:', selectedPatients);
    // TODO: Implement bulk scheduling logic
  };

  const handleBulkReport = () => {
    console.log('Bulk report generation for:', selectedPatients);
    // TODO: Implement bulk report logic
  };

  const handleBulkDelete = () => {
    console.log('Bulk delete for:', selectedPatients);
    // TODO: Implement bulk delete logic with confirmation
  };

  const handleClearSelection = () => {
    setSelectedPatients([]);
  };

  const handleClearFilters = () => {
    setFilters({});
  };

  const handleExportData = () => {
    console.log('Export filtered data');
    // TODO: Implement export logic
  };

  const handleNotificationClick = (notification) => {
    console.log('Notification clicked:', notification);
    setNotificationCount(prev => Math.max(0, prev - 1));
  };

  const handleQuickAction = (action, data) => {
    switch (action) {
      case 'schedule':
        handleScheduleFollowup(data);
        break;
      case 'report':
        handleGenerateReport(data);
        break;
      case 'message': 
        console.log('Send message to:', data?.name);
        break;
      default:
        console.log('Unknown action:', action);
    }
  };

  // Show loading state
  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading patient records...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header 
          notificationCount={notificationCount}
          onNotificationClick={handleNotificationClick}
        />
        <div className="pt-16 flex items-center justify-center h-[calc(100vh-4rem)]">
          <div className="text-center">
            <div className="text-error text-6xl mb-4">⚠️</div>
            <h2 className="text-xl font-semibold text-foreground mb-2">Unable to Load Patient Records</h2>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={loadPatients} variant="default">
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header 
        notificationCount={notificationCount}
        onNotificationClick={handleNotificationClick}
      />
      <div className="pt-16">
        <div className="flex">
          {/* Main Content */}
          <div className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'lg:mr-80' : ''}`}>
            <div className="p-6">
              {/* Page Header */}
              <div className="mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-heading font-bold text-foreground">Patient Records Management</h1>
                    <p className="text-muted-foreground mt-1">
                      Comprehensive patient data organization and historical analysis tracking
                    </p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Button
                      variant="outline"
                      iconName="Upload"
                      iconPosition="left"
                      onClick={() => navigate('/image-upload-analysis')}
                    >
                      New Analysis
                    </Button>
                    <Button
                      variant="default"
                      iconName="UserPlus"
                      iconPosition="left"
                      onClick={() => {
                        // TODO: Implement add patient modal
                        alert('Add patient functionality will be implemented');
                      }}
                    >
                      Add Patient
                    </Button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
                {/* Left Section - Filters and Table */}
                <div className="xl:col-span-3 space-y-6">
                  <PatientFilters
                    filters={filters}
                    onFiltersChange={setFilters}
                    onClearFilters={handleClearFilters}
                    onExportData={handleExportData}
                  />

                  <PatientTable
                    patients={filteredPatients}
                    onPatientSelect={handlePatientSelect}
                    onViewDetails={handleViewDetails}
                    onScheduleFollowup={handleScheduleFollowup}
                    onGenerateReport={handleGenerateReport}
                    selectedPatients={selectedPatients}
                    onPatientToggle={handlePatientToggle}
                    sortConfig={sortConfig}
                    onSort={handleSort}
                  />
                </div>

                {/* Right Section - Summary Panel */}
                <div className="xl:col-span-1">
                  <PatientSummaryPanel
                    selectedPatient={selectedPatient}
                    summaryStats={summaryStats}
                    onScheduleFollowup={handleScheduleFollowup}
                    onGenerateReport={handleGenerateReport}
                    onViewTimeline={handleViewDetails}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Patient Sidebar */}
          <PatientSidebar
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            patientData={selectedPatient}
            onPatientSelect={handlePatientSelect}
            onQuickAction={handleQuickAction}
          />
        </div>
      </div>

      {/* Bulk Actions Bar */}
      <BulkActionsBar
        selectedCount={selectedPatients?.length}
        onClearSelection={handleClearSelection}
        onBulkExport={handleBulkExport}
        onBulkSchedule={handleBulkSchedule}
        onBulkReport={handleBulkReport}
        onBulkDelete={handleBulkDelete}
      />

      {/* Patient Details Modal */}
      <PatientDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        patient={modalPatient}
        onScheduleFollowup={handleScheduleFollowup}
        onGenerateReport={handleGenerateReport}
        onEditPatient={(patient) => console.log('Edit patient:', patient)}
      />
    </div>
  );
};

export default PatientRecordsManagement;