import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate, NavLink } from 'react-router-dom';
import { useNetworkStore } from '../stores/networkStore';
import { useUIStore, ClinicalRole } from '../stores/uiStore';
import { useAlertStore } from '../stores/alertStore';
import { usePatientStore } from '../stores/patientStore';
import {
  HeartPulse,
  LayoutDashboard,
  Users,
  FlaskConical,
  ClipboardCheck,
  FileText,
  RotateCcw,
  Wifi,
  WifiOff,
  BarChart3,
  Settings,
  Bell,
  Search,
  CheckCircle2,
  AlertTriangle,
  Play,
  Award,
  RefreshCw,
  X,
  Menu,
  ChevronRight,
  ArrowRight,
  Activity,
  Plus,
  Stethoscope,
  Sparkles
} from 'lucide-react';
import { cn } from '../lib/utils';
import { GrandJudgeDemoModal } from '../components/GrandJudgeDemoModal';
import { JudgeScorecardModal } from '../components/JudgeScorecardModal';
import { GlobalSearchDialog } from '../components/GlobalSearchDialog';
import { NotificationCenter } from '../components/NotificationCenter';
import { ProfileSettingsModal } from '../components/ProfileSettingsModal';

export const ClinicalShell: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isOnline, toggleOfflineMode, outbox } = useNetworkStore();
  const { activeRole, clinicianName, nurseName, userEmail, userFacility, loginTimestamp, logout, setActiveRole } = useUIStore();
  const { getActiveAlertCount } = useAlertStore();
  const { resetToDemoDefaults } = usePatientStore();

  const [isGrandDemoOpen, setIsGrandDemoOpen] = useState(false);
  const [isScorecardOpen, setIsScorecardOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isProfileSettingsModalOpen, setIsProfileSettingsModalOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setIsProfileOpen(false);
    navigate('/');
  };

  // Global Ctrl+K / Cmd+K search listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const alertCounts = getActiveAlertCount();

  // Onboarding screens (Steps 1, 2, 3, 4) do NOT show the command center sidebar
  const isOnboardingStep =
    location.pathname === '/' ||
    location.pathname === '/login' ||
    location.pathname === '/role-selection' ||
    location.pathname === '/patient-intake' ||
    location.pathname === '/patients/new' ||
    location.pathname === '/observation-entry';

  // Categorized navigation items matching professional healthcare EMR standards
  const navSections = [
    {
      title: 'CLINICAL SURVEILLANCE',
      items: [
        { to: '/command-center', label: 'Command Center', icon: LayoutDashboard, badge: 'Live', badgeStyle: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
        { to: '/patient/NG-024', label: 'Patients Cohort', icon: Users, badge: '4 Beds', badgeStyle: 'bg-sky-500/20 text-sky-300 border-sky-500/40' },
        { to: '/observation-entry', label: 'Bedside Observation Entry', icon: Activity, badge: '+ New', badgeStyle: 'bg-teal-500/20 text-teal-300 border-teal-500/40' },
        { to: '/protocol', label: 'Protocol Fidelity', icon: ClipboardCheck, badge: 'Bundle', badgeStyle: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' }
      ]
    },
    {
      title: 'DECISION SUPPORT & REPLAY',
      items: [
        { to: '/continuity/NG-024', label: 'Continuity Passport', icon: FileText, badge: 'SBAR', badgeStyle: 'bg-sky-500/20 text-sky-300 border-sky-500/40' },
        { to: '/simulation', label: 'Simulation Lab', icon: FlaskConical, badge: 'What-If', badgeStyle: 'bg-purple-500/20 text-purple-300 border-purple-500/40' },
        { to: '/replay', label: 'Safety Replay', icon: RotateCcw, badge: 'Audit', badgeStyle: 'bg-amber-500/20 text-amber-300 border-amber-500/40' }
      ]
    },
    {
      title: 'GOVERNANCE & SYSTEM',
      items: [
        { to: '/offline', label: 'Offline Center', icon: Wifi, badge: outbox.length > 0 ? `${outbox.length} Queued` : 'Synced', badgeStyle: outbox.length > 0 ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
        { to: '/insights', label: 'Insights & Quality', icon: BarChart3, badge: 'CSV', badgeStyle: 'bg-slate-500/20 text-slate-300 border-slate-500/40' },
        { to: '/settings', label: 'Settings & Security', icon: Settings }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans selection:bg-teal-500/20">
      
      {/* ========================================================= */}
      {/* IF ONBOARDING (STEPS 1-4): RENDER CLEAN STANDALONE CARD */}
      {/* ========================================================= */}
      {isOnboardingStep ? (
        <main className="flex-1 w-full flex flex-col">
          <Outlet />
        </main>
      ) : (
        /* ========================================================= */
        /* COMMAND CENTER & CLINICAL VIEWS (STEP 5): FULL DASHBOARD */
        /* ========================================================= */
        <div className="flex-1 flex min-h-screen">
          
          {/* ========================================================= */}
          {/* LEFT SIDEBAR: PROFESSIONAL HEALTHCARE EMR SIDEBAR */}
          {/* ========================================================= */}
          <aside className="hidden lg:flex flex-col w-72 flex-shrink-0 bg-[#0b1c33] text-slate-300 justify-between p-4 border-r border-[#152e4d] select-none shadow-2xl">
            
            <div className="space-y-5">
              {/* Brand Logo & Name */}
              <div
                onClick={() => navigate('/command-center')}
                className="flex items-center gap-3 px-1 py-1 cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-400/40 flex items-center justify-center text-teal-400 group-hover:scale-105 transition-transform shadow-xs">
                  <HeartPulse className="w-5 h-5 text-cyan-400 animate-pulse" />
                </div>
                <div className="flex flex-col">
                  <span className="font-black tracking-tight text-white text-base leading-tight">
                    NadiGuard AI
                  </span>
                  <span className="text-[10px] font-semibold text-teal-400/90 tracking-wide uppercase">
                    Obstetric Safety EMR
                  </span>
                </div>
              </div>

              {/* Attending Midwife On-Duty Identity Card */}
              <div className="bg-[#122846] border border-[#1b3a62] rounded-xl p-3 space-y-1.5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-teal-300">
                    Midwife Shift On-Duty
                  </span>
                  <span className="flex items-center gap-1 text-[9px] font-bold text-emerald-400 font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    LIVE
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-teal-600/50 border border-teal-400/30 text-teal-200 font-bold text-xs flex items-center justify-center">
                    RM
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">
                      {nurseName || 'Sister S. Rao, RM'}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {userFacility || 'Maternal Triage & LDR'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Bedside Action Shortcut */}
              <button
                onClick={() => navigate('/observation-entry')}
                className="w-full bg-gradient-to-r from-teal-600 to-sky-700 hover:from-teal-500 hover:to-sky-600 text-white py-2 px-3 rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 group"
              >
                <Plus className="w-3.5 h-3.5 group-hover:rotate-90 transition-transform" />
                <span>+ Bedside Vitals Intake</span>
              </button>

              {/* Grouped Clinical Navigation Menu */}
              <nav className="space-y-4 pt-1">
                {navSections.map((sec) => (
                  <div key={sec.title} className="space-y-1">
                    <div className="px-2 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 font-mono">
                      {sec.title}
                    </div>
                    <div className="space-y-0.5">
                      {sec.items.map((item) => {
                        const Icon = item.icon;
                        const isActive =
                          item.to === '/command-center'
                            ? location.pathname === '/command-center'
                            : location.pathname.startsWith(item.to);

                        return (
                          <NavLink
                            key={item.to}
                            to={item.to}
                            className={({ isActive: match }) =>
                              cn(
                                'flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all',
                                isActive || match
                                  ? 'bg-[#1b385e] text-sky-200 font-bold shadow-xs border border-sky-600/30'
                                  : 'text-slate-300 hover:text-white hover:bg-[#132742]'
                              )
                            }
                          >
                            <div className="flex items-center gap-2.5">
                              <Icon className="w-4 h-4 flex-shrink-0" />
                              <span>{item.label}</span>
                            </div>
                            {item.badge && (
                              <span className={cn("px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border", item.badgeStyle || "bg-slate-700/50 text-slate-300 border-slate-600")}>
                                {item.badge}
                              </span>
                            )}
                          </NavLink>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </nav>
            </div>

            {/* Bottom Status Box in Sidebar */}
            <div className="pt-4 border-t border-[#173356] space-y-2.5">
              <div className="p-3 rounded-xl bg-[#10243e] border border-[#1a385f] space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-200">
                    Clinical Telemetry Gateway
                  </span>
                  <button
                    onClick={resetToDemoDefaults}
                    className="text-slate-400 hover:text-white transition-colors"
                    title="Reset Synthetic Demo"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-1 pt-1 border-t border-[#1a385f]/80 text-[10px] font-mono">
                  <div className="flex items-center justify-between text-emerald-300">
                    <span>Edge ML Engine:</span>
                    <span className="font-bold">ACTIVE</span>
                  </div>
                  <div className="flex items-center justify-between text-sky-300">
                    <span>FHIR / HL7 Gateway:</span>
                    <span className="font-bold">CONNECTED</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Protocol:</span>
                    <span>FIGO/WHO Stage 1</span>
                  </div>
                </div>
              </div>

              {/* Step Flow Switcher Shortcut for Judges */}
              <div className="flex items-center justify-between text-[10px] text-slate-400 px-1 font-semibold">
                <button
                  onClick={() => navigate('/')}
                  className="hover:text-sky-300 transition-colors"
                >
                  ← Sign In
                </button>
                <button
                  onClick={() => setIsGrandDemoOpen(true)}
                  className="text-teal-400 hover:underline font-bold"
                >
                  Guided Tour
                </button>
              </div>
            </div>

          </aside>

          {/* ========================================================= */}
          {/* MAIN CONTENT AREA WITH TOP BAR MATCHING IMAGE 5 */}
          {/* ========================================================= */}
          <div className="flex-1 flex flex-col min-w-0 bg-[#f8fafc]">
            
            {/* Top Bar Header */}
            <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
              
              {/* Left: Search Bar matching Image 5 */}
              <div className="flex items-center gap-3 flex-1 max-w-md">
                <div
                  onClick={() => setIsSearchOpen(true)}
                  className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 text-slate-400 text-xs cursor-pointer shadow-xs transition-colors"
                >
                  <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span className="truncate">Search patient, alert, simulation...</span>
                </div>
              </div>

              {/* Right: Notifications, Avatar, Status Pill */}
              <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0">
                
                {/* Notification Bell */}
                <button
                  onClick={() => setNotificationsOpen(true)}
                  className="relative p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                  title="Alerts and notifications"
                >
                  <Bell className="w-4 h-4" />
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
                </button>

                {/* User Avatar & Interactive Profile Popover with Logout */}
                <div className="relative">
                  <button
                    onClick={() => setIsProfileOpen((prev) => !prev)}
                    className="flex items-center gap-2 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                    title="Click to view clinician profile & logout"
                  >
                    <div className="w-7 h-7 rounded-full bg-teal-700 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                      {clinicianName.slice(0, 2).toUpperCase() || 'CO'}
                    </div>
                    <div className="text-left hidden sm:block">
                      <div className="text-xs font-bold text-slate-800 leading-tight">
                        {nurseName || clinicianName}
                      </div>
                      <div className="text-[10px] text-slate-500 leading-tight">
                        {activeRole.replace(/_/g, ' ')}
                      </div>
                    </div>
                  </button>

                  {/* Profile Details Dropdown Modal */}
                  {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-slate-200 p-4 z-50 text-left space-y-3.5 animate-fade-in">
                      <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded-full bg-teal-700 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                            {clinicianName.slice(0, 2).toUpperCase() || 'CO'}
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-[#0e2a47] leading-snug">
                              {clinicianName}
                            </h4>
                            <div className="text-[11px] text-slate-500 font-medium">
                              Attending Nurse: <strong className="text-teal-700 font-bold">{nurseName}</strong>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => setIsProfileOpen(false)}
                          className="text-slate-400 hover:text-slate-600 p-1"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-2 text-xs text-slate-600">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Clinical Role:</span>
                          <span className="font-semibold text-slate-800">{activeRole.replace(/_/g, ' ')}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Attending Midwife:</span>
                          <span className="font-bold text-teal-800">{nurseName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Email:</span>
                          <span className="font-mono text-slate-800 truncate max-w-[170px]">{userEmail || 'sr.rao@stmarys-maternity.org'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Ward / Unit:</span>
                          <span className="font-medium text-slate-800">{userFacility || 'Maternity Ward 3'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Session Status:</span>
                          <span className="font-mono text-emerald-700 font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            {loginTimestamp || 'Active Now'}
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
                        <button
                          onClick={() => {
                            setIsProfileOpen(false);
                            setIsProfileSettingsModalOpen(true);
                          }}
                          className="w-full bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Settings className="w-3.5 h-3.5 text-teal-600" />
                          <span>Edit Profile & Password</span>
                        </button>
                        <button
                          onClick={handleLogout}
                          className="w-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 py-1.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          <span>Log Out / Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Online Status Pill matching Image 5: '● Online →' */}
                <button
                  onClick={toggleOfflineMode}
                  className={cn(
                    'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors border shadow-xs',
                    isOnline
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                      : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                  )}
                  title="Toggle network connectivity"
                >
                  <span
                    className={cn(
                      'w-2 h-2 rounded-full',
                      isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                    )}
                  />
                  <span>{isOnline ? 'Online' : 'Offline'}</span>
                  <ArrowRight className="w-3 h-3 text-slate-400 ml-0.5" />
                </button>

              </div>
            </header>

            {/* Main Content Body */}
            <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
              <Outlet />
            </main>

          </div>

        </div>
      )}

      {/* ========================================================= */}
      {/* GLOBAL MODALS & UTILITIES */}
      {/* ========================================================= */}
      {isGrandDemoOpen && (
        <GrandJudgeDemoModal
          isOpen={isGrandDemoOpen}
          onClose={() => setIsGrandDemoOpen(false)}
        />
      )}

      {isScorecardOpen && (
        <JudgeScorecardModal
          isOpen={isScorecardOpen}
          onClose={() => setIsScorecardOpen(false)}
        />
      )}

      {isSearchOpen && (
        <GlobalSearchDialog
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
        />
      )}

      {notificationsOpen && (
        <NotificationCenter
          isOpen={notificationsOpen}
          onClose={() => setNotificationsOpen(false)}
        />
      )}

      {/* Nurse Profile & Security Settings Modal */}
      <ProfileSettingsModal
        isOpen={isProfileSettingsModalOpen}
        onClose={() => setIsProfileSettingsModalOpen(false)}
      />

    </div>
  );
};
