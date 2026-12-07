import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ToastProvider } from './context/ToastContext';
import { AppModuleId } from './config/rbac';

// Common Components
import { DemoRoleBar } from './components/common/DemoRoleBar';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { LoadingState } from './components/common/UIPrimitives';

// Landing & Demo Access
import { LandingPage } from './components/landing/LandingPage';
import { DemoRoleSelector } from './components/auth/DemoRoleSelector';
import { RoleViewGuard } from './components/auth/RoleViewGuard';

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
import { EventsManagement } from './components/events/EventsManagement';
import { EvidenceRepository } from './components/evidence/EvidenceRepository';
import { DocumentIntelligenceView } from './components/evidence/DocumentIntelligenceView';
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

const TAB_TO_SLUG: Record<string, string> = {
  Dashboard: 'dashboard',
  'AI Insights': 'ai-insights',
  Analytics: 'analytics',
  Students: 'students',
  Faculty: 'faculty',
  Departments: 'departments',
  Programs: 'programs',
  Activities: 'activities',
  Achievements: 'achievements',
  Events: 'events',
  'Evidence Repository': 'repository',
  'Document Intelligence': 'document-intelligence',
  Verification: 'verification',
  Accreditation: 'accreditation',
  Compliance: 'compliance',
  Reports: 'reports',
  Notifications: 'notifications',
  'Audit Logs': 'audit-logs',
  Settings: 'settings',
};

const SLUG_ALIASES: Record<string, string> = {
  documents: 'Evidence Repository',
};

function resolveInitialTab(): string {
  const pathSlug = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  const hashSlug = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  const slug = hashSlug || pathSlug;
  if (SLUG_ALIASES[slug]) {
    return SLUG_ALIASES[slug];
  }
  const match = Object.entries(TAB_TO_SLUG).find(([, s]) => s === slug);
  return match ? match[0] : 'Dashboard';
}

function MainApp() {
  const { currentUser, isDemoSessionActive, isLoadingData, switchRole } = useApp();
  const [activeTab, setActiveTabState] = useState<string>(resolveInitialTab);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [aiAssistantOpen, setAIAssistantOpen] = useState<boolean>(false);
  const [addActivityModalOpen, setAddActivityModalOpen] = useState<boolean>(false);
  const [uploadEvidenceModalOpen, setUploadEvidenceModalOpen] = useState<boolean>(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');
  const [showLanding, setShowLanding] = useState<boolean>(false);

  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    const slug = TAB_TO_SLUG[tab] || 'dashboard';
    window.history.replaceState(null, '', `/${slug}`);
  };

  useEffect(() => {
    const syncFromUrl = () => {
      setActiveTabState(resolveInitialTab());
    };
    window.addEventListener('hashchange', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, []);

  if (isLoadingData) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <LoadingState message="Loading institutional demo workspace..." />
        </div>
      </div>
    );
  }

  if (showLanding && !isDemoSessionActive) {
    return (
      <LandingPage
        onGoToLogin={() => setShowLanding(false)}
        onEnterDemo={() => {
          switchRole('admin');
          setShowLanding(false);
        }}
      />
    );
  }

  if (!isDemoSessionActive || !currentUser) {
    return (
      <DemoRoleSelector
        onSelectComplete={() => {}}
        onBackToOverview={() => setShowLanding(true)}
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
      case 'Events':
        return <EventsManagement />;
      case 'Evidence Repository':
        return (
          <EvidenceRepository
            isUploadModalOpen={uploadEvidenceModalOpen}
            setIsUploadModalOpen={setUploadEvidenceModalOpen}
          />
        );
      case 'Document Intelligence':
        return <DocumentIntelligenceView />;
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
      <DemoRoleBar />

      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        openAIAssistant={() => setAIAssistantOpen(true)}
        onGlobalSearch={handleGlobalSearch}
      />

      <div className="flex-1 flex w-full">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isOpen={sidebarOpen}
          closeMobileSidebar={() => setSidebarOpen(false)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full min-w-0 overflow-x-hidden">
          <RoleViewGuard
            role={currentUser?.role}
            moduleId={activeTab as AppModuleId}
            onFallbackToDashboard={() => setActiveTab('Dashboard')}
          >
            {renderTabContent()}
          </RoleViewGuard>
        </main>
      </div>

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
