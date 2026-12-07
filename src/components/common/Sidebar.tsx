import React from 'react';
import { useApp } from '../../context/AppContext';
import { canAccessModule, AppModuleId } from '../../config/rbac';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Building2,
  BookOpen,
  Activity as ActivityIcon,
  Award,
  Calendar,
  FileText,
  ScanText,
  FileCheck2,
  Award as AccreditationIcon,
  ShieldAlert,
  BarChart3,
  FileBarChart,
  Brain,
  Bell,
  History,
  Settings,
  Sparkles,
  X
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  closeMobileSidebar: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: number;
  badgeColor?: string;
  roles?: string[]; // Allowed roles if restricted
}

interface NavGroup {
  groupName: string;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isOpen,
  closeMobileSidebar
}) => {
  const { currentUser, evidence, complianceItems, aiInsights, notifications } = useApp();

  const pendingVerificationCount = evidence.filter((e) => e.verificationStatus === 'Pending').length;
  const atRiskComplianceCount = complianceItems.filter((c) => c.status === 'At Risk' || c.riskLevel === 'High').length;
  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  const navGroups: NavGroup[] = [
    {
      groupName: 'Executive Center',
      items: [
        { id: 'Dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'AI Insights', label: 'AI Intelligence', icon: Brain, badge: aiInsights.length, badgeColor: 'bg-indigo-500' },
        { id: 'Analytics', label: 'Analytics', icon: BarChart3 }
      ]
    },
    {
      groupName: 'Institutional Data',
      items: [
        { id: 'Students', label: 'Student Records', icon: GraduationCap },
        { id: 'Faculty', label: 'Faculty Records', icon: Users },
        { id: 'Departments', label: 'Departments', icon: Building2 },
        { id: 'Programs', label: 'Academic Programs', icon: BookOpen }
      ]
    },
    {
      groupName: 'Activities & Evidence',
      items: [
        { id: 'Activities', label: 'Activities Workspace', icon: ActivityIcon },
        { id: 'Achievements', label: 'Achievements & Research', icon: Award },
        { id: 'Events', label: 'Events Calendar', icon: Calendar },
        { id: 'Evidence Repository', label: 'Evidence Repository', icon: FileText },
        { id: 'Document Intelligence', label: 'Document Intelligence', icon: ScanText },
        {
          id: 'Verification',
          label: 'Evidence Verification',
          icon: FileCheck2,
          badge: pendingVerificationCount,
          badgeColor: 'bg-amber-500'
        }
      ]
    },
    {
      groupName: 'Accreditation & Compliance',
      items: [
        { id: 'Accreditation', label: 'Accreditation Center', icon: AccreditationIcon },
        {
          id: 'Compliance',
          label: 'Compliance Monitoring',
          icon: ShieldAlert,
          badge: atRiskComplianceCount > 0 ? atRiskComplianceCount : undefined,
          badgeColor: 'bg-rose-500'
        },
        { id: 'Reports', label: 'Report Generator', icon: FileBarChart }
      ]
    },
    {
      groupName: 'System & Governance',
      items: [
        { id: 'Notifications', label: 'Notifications', icon: Bell, badge: unreadNotifCount, badgeColor: 'bg-sky-500' },
        { id: 'Audit Logs', label: 'Audit Logs', icon: History },
        { id: 'Settings', label: 'Settings', icon: Settings }
      ]
    }
  ];

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    closeMobileSidebar();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={closeMobileSidebar}
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-40 md:hidden transition-opacity"
        />
      )}

      {/* Sidebar Navigation Panel */}
      <aside
        className={`fixed md:sticky top-0 md:top-[57px] left-0 z-50 md:z-40 w-64 md:w-60 h-screen md:h-[calc(100vh-57px)] bg-white text-slate-700 border-r border-slate-200 flex flex-col transition-transform duration-300 ease-in-out shrink-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="md:hidden flex items-center justify-between px-4 py-3 border-b border-slate-200">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-800">Navigation</span>
          <button
            onClick={closeMobileSidebar}
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5 scrollbar-thin scrollbar-thumb-slate-200">
          {navGroups.map((group, idx) => {
            const visibleItems = group.items.filter((item) =>
              canAccessModule(currentUser?.role, item.id as AppModuleId)
            );
            if (visibleItems.length === 0) return null;

            return (
              <div key={idx} className="space-y-0.5">
                <h3 className="px-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
                  {group.groupName}
                </h3>

                {visibleItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-sky-50 text-sky-700 font-semibold border border-sky-200 shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-sky-600' : 'text-slate-400'}`} />
                      <span className="truncate">{item.label}</span>
                    </div>

                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`px-1.5 py-0.2 rounded-md text-[10px] font-bold text-white ${
                          item.badgeColor || 'bg-sky-600'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            );
          })}
        </div>

        {/* Sidebar Footer Info */}
        <div className="p-3 border-t border-slate-200 bg-slate-50/80">
          <div className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-sky-600 shrink-0" />
            <div className="text-[11px] leading-tight">
              <p className="font-semibold text-slate-800">NAAC A+ Autonomous</p>
              <p className="text-[10px] text-slate-500">Institutional Engine v2.5</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
