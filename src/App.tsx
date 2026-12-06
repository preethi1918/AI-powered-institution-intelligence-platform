import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ToastProvider } from './context/ToastContext';

// Common Components
import { DemoRoleBar } from './components/common/DemoRoleBar';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';

// Landing & Auth
import { LandingPage } from './components/landing/LandingPage';
import { LoginPage } from './components/auth/LoginPage';
import { ForgotPasswordModal } from './components/auth/ForgotPasswordModal';

// Executive / Dashboard
import { ExecutiveDashboard } from './components/dashboard/ExecutiveDashboard';
import { AIInsightsCenter } from './components/ai/AIInsightsCenter';
import { AnalyticsDashboard } from './components/analytics/AnalyticsDashboard';

// Institutional Data
import { StudentManagement } from './components/students/StudentManagement';
import { FacultyManagement } from './components/faculty/FacultyManagement';
import { DepartmentManagement } from './components/departments/DepartmentManagement';
import { ProgramManagement } from './components/programs/ProgramManagement';

// Activities & Evidence
import { ActivityManagement } from './components/activities/ActivityManagement';
import { AchievementManagement } from './components/achievements/AchievementManagement';
import { EvidenceRepository } from './components/evidence/EvidenceRepository';
import { VerificationWorkspace } from './components/verification/VerificationWorkspace';

// Accreditation & Compliance
import { AccreditationCenter } from './components/accreditation/AccreditationCenter';
import { ComplianceCenter } from './components/compliance/ComplianceCenter';
import { ReportsView } from './components/reports/ReportsView';

// System & Governance
import { NotificationsView } from './components/system/NotificationsView';
import { AuditLogsView } from './components/system/AuditLogsView';
import { SettingsView } from './components/system/SettingsView';

// AI Assistant Floating Modal
import { AIAssistantModal } from './components/ai/AIAssistantModal';

function MainApp() {
  const { isAuthenticated } = useApp();
  const [activeTab, setActiveTab] = useState<string>('Dashboard');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [aiAssistantOpen, setAIAssistantOpen] = useState<boolean>(false);
  const [addActivityModalOpen, setAddActivityModalOpen] = useState<boolean>(false);
  const [uploadEvidenceModalOpen, setUploadEvidenceModalOpen] = useState<boolean>(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');

  // Auth pages state
  const [viewMode, setViewMode] = useState<'landing' | 'login' | 'app'>('app');
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState<boolean>(false);

  if (!isAuthenticated || viewMode === 'login') {
    return (
      <>
        <LoginPage
          onSuccess={() => setViewMode('app')}
          onForgotPassword={() => setForgotPasswordOpen(true)}
        />
        <ForgotPasswordModal
          isOpen={forgotPasswordOpen}
          onClose={() => setForgotPasswordOpen(false)}
        />
      </>
    );
  }

  if (viewMode === 'landing') {
    return (
      <LandingPage
        onGoToLogin={() => setViewMode('login')}
        onEnterDemo={() => setViewMode('app')}
      />
    );
  }

  const handleOpenAddActivity = () => {
    setActiveTab('Activities');
    setAddActivityModalOpen(true);
  };

  const handleOpenUploadEvidence = () => {
    setActiveTab('Evidence Repository');
    setUploadEvidenceModalOpen(true);
  };

  const handleGlobalSearch = (query: string) => {
    setGlobalSearchQuery(query);
    setActiveTab('Activities');
  };

  // Active Tab View Switcher
  const renderTabContent = () => {
    switch (activeTab) {
      case 'Dashboard':
        return (
          <ExecutiveDashboard
            setActiveTab={setActiveTab}
            openAIAssistant={() => setAIAssistantOpen(true)}
            openAddActivityModal={handleOpenAddActivity}
            openUploadEvidenceModal={handleOpenUploadEvidence}
          />
        );
      case 'AI Insights':
        return <AIInsightsCenter openAIAssistant={() => setAIAssistantOpen(true)} />;
      case 'Analytics':
        return <AnalyticsDashboard />;
      case 'Students':
        return <StudentManagement />;
      case 'Faculty':
        return <FacultyManagement />;
      case 'Departments':
        return <DepartmentManagement />;
      case 'Programs':
        return <ProgramManagement />;
      case 'Activities':
        return (
          <ActivityManagement
            key={globalSearchQuery || 'activities'}
            isAddModalOpen={addActivityModalOpen}
            setIsAddModalOpen={setAddActivityModalOpen}
            openUploadEvidenceModal={handleOpenUploadEvidence}
            initialSearchQuery={globalSearchQuery}
          />
        );
      case 'Achievements':
        return <AchievementManagement />;
      case 'Evidence Repository':
        return (
          <EvidenceRepository
            isUploadModalOpen={uploadEvidenceModalOpen}
            setIsUploadModalOpen={setUploadEvidenceModalOpen}
          />
        );
      case 'Verification':
        return <VerificationWorkspace />;
      case 'Accreditation':
        return <AccreditationCenter />;
      case 'Compliance':
        return <ComplianceCenter />;
      case 'Reports':
        return <ReportsView />;
      case 'Notifications':
        return <NotificationsView setActiveTab={setActiveTab} />;
      case 'Audit Logs':
        return <AuditLogsView />;
      case 'Settings':
        return <SettingsView />;
      default:
        return (
          <ExecutiveDashboard
            setActiveTab={setActiveTab}
            openAIAssistant={() => setAIAssistantOpen(true)}
            openAddActivityModal={handleOpenAddActivity}
            openUploadEvidenceModal={handleOpenUploadEvidence}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-sky-500 selection:text-white">
      {/* Top Demo Persona Switcher Bar */}
      <DemoRoleBar />

      {/* Primary Sticky Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        openAIAssistant={() => setAIAssistantOpen(true)}
        onGlobalSearch={handleGlobalSearch}
      />

      {/* Main Layout Container */}
      <div className="flex-1 flex w-full">
        {/* Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isOpen={sidebarOpen}
          closeMobileSidebar={() => setSidebarOpen(false)}
        />

        {/* Main Content View Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full min-w-0 overflow-x-hidden">
          {renderTabContent()}
        </main>
      </div>

      {/* AI Intelligence Floating Assistant Modal */}
      <AIAssistantModal
        isOpen={aiAssistantOpen}
        onClose={() => setAIAssistantOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppProvider>
        <MainApp />
      </AppProvider>
    </ToastProvider>
  );
}

