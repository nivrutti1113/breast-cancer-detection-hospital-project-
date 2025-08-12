import React from "react";
import { BrowserRouter, Routes as RouterRoutes, Route } from "react-router-dom";
import ScrollToTop from "components/ScrollToTop";
import ErrorBoundary from "components/ErrorBoundary";
import NotFound from "pages/NotFound";
import Login from './pages/login';
import PatientRecordsManagement from './pages/patient-records-management';
import Dashboard from './pages/dashboard';
import AIResultsExplainableAnalysis from './pages/ai-results-explainable-analysis';
import ImageUploadAnalysis from './pages/image-upload-analysis';
import MedicalReportGeneration from './pages/medical-report-generation';

const Routes = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
      <ScrollToTop />
      <RouterRoutes>
        {/* Define your route here */}
        <Route path="/" element={<AIResultsExplainableAnalysis />} />
        <Route path="/login" element={<Login />} />
        <Route path="/patient-records-management" element={<PatientRecordsManagement />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/ai-results-explainable-analysis" element={<AIResultsExplainableAnalysis />} />
        <Route path="/image-upload-analysis" element={<ImageUploadAnalysis />} />
        <Route path="/medical-report-generation" element={<MedicalReportGeneration />} />
        <Route path="*" element={<NotFound />} />
      </RouterRoutes>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default Routes;
