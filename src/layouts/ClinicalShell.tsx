import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { GlobalSafetyBanner } from '../components/GlobalSafetyBanner';
import { GrandJudgeDemoModal } from '../components/GrandJudgeDemoModal';
import { useNetworkStore } from '../stores/networkStore';
import { useUIStore, ClinicalRole } from '../stores/uiStore';
import { useAlertStore } from '../stores/alertStore';
import { usePatientStore } from '../stores/patientStore';
import {
  Activity,
  LayoutDashboard,
  User,
  FlaskConical,
  ClipboardCheck,
  FileText,
  RotateCcw,
  Wifi,
  WifiOff,
  BarChart3,
  Settings,
  Shield,
  RefreshCw,
  Bell,
  HeartPulse,
  Play,
  CheckCircle2,
  Users,
  Menu,
  X,
  ShieldAlert,
  ChevronRight,
  UserCheck
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { cn } from '../lib/utils';

export const ClinicalShell: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isOnline, bandwidthTier, toggleOfflineMode, outbox } = useNetworkStore();
  const { activeRole, clinicianName, setActiveRole } = useUIStore();
  const { getActiveAlertCount, alerts, acknowledgeAlert } = useAlertStore();
  const { resetToDemoDefaults } = usePatientStore();

  const [isGrandDemoOpen, setIsGrandDemoOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const alertCounts = getActiveAlertCount();
  const isLandingOrLogin = location.pathname === '/' || location.pathname === '/login';

  const navItems = [
    { to: '/command-center', label: 'Command Center', icon: LayoutDashboard },
    { to: '/patient/NG-024', label: 'Patients', icon: Activity },
    { to: '/simulation', label: 'Simulation Lab', icon: FlaskConical },
    { to: '/protocol', label: 'Protocol Fidelity', icon: ClipboardCheck },
    { to: '/continuity/NG-024', label: 'Continuity', icon: FileText },
    { to: '/replay', label: 'Safety Replay', icon: RotateCcw },
    { to: '/offline', label: 'Offline Center', icon: Wifi, badge: outbox.length > 0 ? outbox.length : null },
    { to: '/insights', label: 'Insights', icon: BarChart3 },
    { to: '/settings', label: 'Settings', icon: Settings }
  ];

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setActiveRole(e.target.value as ClinicalRole);
  };

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.startsWith('/patient')) return 'Patient Trajectory Monitoring';
    if (path.startsWith('/continuity')) return 'Continuity Passport';
    if (path === '/command-center') return 'Maternal Safety Command Center';
    if (path === '/simulation') return 'Simulation Lab';
    if (path === '/protocol') return 'Protocol Fidelity';
    if (path === '/replay') return 'Safety Replay';
    if (path === '/offline') return 'Offline Sync Center';
    if (path === '/insights') return 'Impact & Safety Insights';
    if (path === '/settings') return 'Settings & Trust Center';
    return 'NadiGuard AI Platform';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-teal-500/30 selection:text-teal-200">
      
      {/* 1. Global Safety Banner */}
      <GlobalSafetyBanner />

      {/* Render full layout or raw outlet for landing/login */}
      {isLandingOrLogin ? (
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-4 md:py-6">
          <Outlet />
        </main>
      ) : (
        <div className="flex-1 flex flex-col">
          
          {/* Top Bar */}
          <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-slate-800/80 px-4 py-2.5">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
              
              {/* Left: Mobile Toggle & Brand / Breadcrumb */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-slate-800"
                  aria-label="Toggle Navigation Menu"
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>

                <NavLink to="/command-center" className="flex items-center gap-2.5 group">
                  <div className="w-8 h-8 rounded-xl bg-teal-500/15 border border-teal-500/40 flex items-center justify-center text-teal-400 group-hover:border-teal-300 transition-colors shadow-md shadow-teal-950/50 glow-teal">
                    <HeartPulse className="w-4 h-4 text-teal-400" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-display font-black tracking-wider text-base text-slate-100">NADIGUARD</span>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest bg-teal-500/20 text-teal-300 px-1.5 py-0.5 rounded border border-teal-500/40 glow-teal">
                      AI
                    </span>
                  </div>
                </NavLink>

                <div className="hidden sm:flex items-center text-xs text-slate-500 font-mono">
                  <ChevronRight className="w-3.5 h-3.5 mx-1" />
                  <span className="text-slate-300 font-medium">{getPageTitle()}</span>
                </div>
              </div>

              {/* Right Controls: GRAND DEMO, Network, Role, Notifications, Profile, Reset */}
              <div className="flex items-center gap-2">
                
                {/* Grand Judge Demo Button */}
                <button
                  onClick={() => setIsGrandDemoOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-teal-500/20 border border-teal-400/60 text-teal-300 hover:bg-teal-500/30 transition-all text-xs font-mono font-bold shadow-md shadow-teal-950/50"
                  title="Launch guided 3-minute hackathon presentation"
                >
                  <Play className="w-3 h-3 fill-current text-teal-400" />
                  <span>GRAND DEMO</span>
                </button>

                {/* Notifications Bell with Popover */}
                <div className="relative">
                  <button
                    onClick={() => setNotificationsOpen(!notificationsOpen)}
                    className={cn(
                      'flex items-center gap-1 px-2 py-1 rounded border text-xs font-mono transition-colors',
                      alertCounts.total > 0
                        ? 'bg-rose-950/40 border-rose-500/50 text-rose-300 hover:bg-rose-900/40'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    )}
                    title="Active Clinical Alerts"
                  >
                    <Bell className={cn('w-3.5 h-3.5', alertCounts.total > 0 && 'text-rose-400 animate-pulse')} />
                    {alertCounts.total > 0 && (
                      <span className="font-bold">{alertCounts.total}</span>
                    )}
                  </button>

                  {/* Notifications Popover Dropdown */}
                  {notificationsOpen && (
                    <div className="absolute right-0 mt-2 w-80 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-3 z-50 animate-in fade-in space-y-2.5">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-200">
                          <Bell className="w-3.5 h-3.5 text-teal-400" />
                          <span>ACTIVE ALERTS ({alerts.filter(a => !a.resolved).length})</span>
                        </div>
                        <button
                          onClick={() => setNotificationsOpen(false)}
                          className="text-[10px] text-slate-500 hover:text-slate-300 font-mono"
                        >
                          CLOSE
                        </button>
                      </div>

                      <div className="max-h-60 overflow-y-auto space-y-1.5 text-xs">
                        {alerts.filter(a => !a.resolved).length === 0 ? (
                          <div className="text-center py-4 text-slate-500 text-xs font-mono">
                            No unacknowledged alerts
                          </div>
                        ) : (
                          alerts.filter(a => !a.resolved).map(alert => (
                            <div
                              key={alert.id}
                              className={cn(
                                'p-2 rounded-lg border flex flex-col gap-1',
                                alert.tier === 'RED'
                                  ? 'bg-rose-950/20 border-rose-500/40 text-rose-200'
                                  : 'bg-amber-950/20 border-amber-500/40 text-amber-200'
                              )}
                            >
                              <div className="flex items-center justify-between font-mono text-[11px]">
                                <span className="font-bold">{alert.patientId}</span>
                                <span className="text-[10px] text-slate-400">T+{alert.minutesPostpartum}m</span>
                              </div>
                              <div className="text-xs font-semibold text-slate-100">{alert.title}</div>
                              <div className="flex items-center justify-between pt-1">
                                <span className="text-[10px] text-slate-400 font-mono">Rule: {alert.clinicalRule}</span>
                                <button
                                  onClick={() => {
                                    acknowledgeAlert(alert.id, clinicianName);
                                    setNotificationsOpen(false);
                                  }}
                                  className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30 hover:bg-teal-500/30"
                                >
                                  {alert.acknowledged ? 'Acknowledged ✓' : 'Acknowledge'}
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      <div className="pt-1.5 border-t border-slate-800 text-center">
                        <NavLink
                          to="/command-center"
                          onClick={() => setNotificationsOpen(false)}
                          className="text-[11px] font-mono text-teal-400 hover:underline block"
                        >
                          View All in Command Center →
                        </NavLink>
                      </div>
                    </div>
                  )}
                </div>

                {/* Network / Local Engine Ready Pill */}
                <button
                  onClick={toggleOfflineMode}
                  className={cn(
                    'flex items-center gap-1.5 px-2 py-1 rounded border text-xs font-mono transition-colors',
                    isOnline
                      ? 'bg-slate-900 border-teal-500/30 text-teal-300 hover:border-teal-400'
                      : 'bg-amber-950/40 border-amber-500/40 text-amber-300 hover:border-amber-400'
                  )}
                  title="Click to toggle offline mode simulation"
                >
                  {isOnline ? (
                    <>
                      <Wifi className="w-3 h-3 text-teal-400" />
                      <span className="hidden sm:inline">LOCAL READY</span>
                    </>
                  ) : (
                    <>
                      <WifiOff className="w-3 h-3 text-amber-400" />
                      <span>OFFLINE</span>
                    </>
                  )}
                </button>

                {/* Current Mode / Role Switcher */}
                <div className="hidden md:flex items-center bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs">
                  <select
                    value={activeRole}
                    onChange={handleRoleChange}
                    className="bg-transparent text-[11px] text-slate-300 font-medium focus:outline-none cursor-pointer"
                  >
                    <option value="STAFF_MIDWIFE" className="bg-slate-900 text-slate-200">Staff Midwife</option>
                    <option value="TRIAGE_LEAD" className="bg-slate-900 text-slate-200">Triage Lead</option>
                    <option value="OBSTETRICIAN" className="bg-slate-900 text-slate-200">Obstetrician</option>
                    <option value="QUALITY_AUDITOR" className="bg-slate-900 text-slate-200">Quality Auditor</option>
                  </select>
                </div>

                {/* Profile Avatar / Badge */}
                <div className="flex items-center gap-1.5 bg-slate-900/80 border border-slate-800 rounded px-2 py-1">
                  <div className="w-5 h-5 rounded-full bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-300 text-[10px] font-bold">
                    SR
                  </div>
                  <span className="text-[11px] text-slate-300 font-mono hidden xl:inline">{clinicianName}</span>
                </div>

                {/* Reset to Demo Defaults */}
                <button
                  onClick={resetToDemoDefaults}
                  className="p-1.5 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-slate-800 transition-colors"
                  title="Reset synthetic cohort to baseline"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>

              </div>
            </div>
          </header>

          {/* Main Body with Left Navigation Sidebar + Content Outlet */}
          <div className="flex-1 flex max-w-7xl w-full mx-auto">
            
            {/* Left Navigation Sidebar (Desktop) */}
            <aside className="hidden lg:flex flex-col w-56 flex-shrink-0 border-r border-slate-800/80 bg-slate-950/70 p-3 justify-between">
              
              {/* Navigation Items */}
              <div className="space-y-1">
                <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-500 font-semibold">
                  NAVIGATION
                </div>
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname.startsWith(
                    item.to.split('/')[1] === 'patient' || item.to.split('/')[1] === 'continuity'
                      ? `/${item.to.split('/')[1]}`
                      : item.to
                  );

                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive: match }) =>
                        cn(
                          'flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors',
                          isActive || match
                            ? 'bg-slate-900 text-teal-300 border border-teal-500/40 shadow-sm'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                        )
                      }
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="px-1.5 py-0.2 rounded-full text-[9px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>

              {/* Bottom Indicators in Left Navigation */}
              <div className="pt-3 border-t border-slate-800/80 space-y-2 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-slate-400 uppercase font-semibold">ENVIRONMENT</span>
                    <span className="text-amber-400 font-bold">SYNTHETIC DEMO</span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-800/60">
                    <span className="text-slate-400 uppercase font-semibold">ENGINE</span>
                    <span className="text-teal-400 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
                      LOCAL READY
                    </span>
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 text-center leading-tight">
                  Not for clinical decision-making
                </div>
              </div>

            </aside>

            {/* Mobile Navigation Drawer */}
            {mobileMenuOpen && (
              <div className="lg:hidden fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <HeartPulse className="w-5 h-5 text-teal-400" />
                      <span className="font-bold text-sm">NADIGUARD AI</span>
                    </div>
                    <button
                      onClick={() => setMobileMenuOpen(false)}
                      className="p-1 rounded text-slate-400 hover:text-white"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="space-y-1 mt-4">
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className={({ isActive }) =>
                            cn(
                              'flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium',
                              isActive
                                ? 'bg-slate-900 text-teal-300 border border-teal-500/30'
                                : 'text-slate-400 hover:text-white hover:bg-slate-900'
                            )
                          }
                        >
                          <div className="flex items-center gap-3">
                            <Icon className="w-4 h-4" />
                            <span>{item.label}</span>
                          </div>
                          {item.badge && (
                            <span className="px-1.5 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              {item.badge}
                            </span>
                          )}
                        </NavLink>
                      );
                    })}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-center text-xs font-mono text-slate-400">
                  Synthetic Demo · Local Engine Ready
                </div>
              </div>
            )}

            {/* Main Content Area */}
            <main className="flex-1 w-full min-w-0 px-4 sm:px-6 py-4 md:py-6 overflow-y-auto">
              <Outlet />
            </main>

          </div>

          {/* Bottom Clinical Footer */}
          <footer className="border-t border-slate-900 bg-slate-950 py-3 px-4 text-center mt-auto">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
              <div className="flex items-center gap-1.5 font-medium">
                <Shield className="w-3.5 h-3.5 text-teal-400/80" />
                <span>Synthetic Demo · Local Engine Ready · Not for clinical decision-making</span>
              </div>
              <div className="text-[11px] text-slate-600 font-mono">
                NadiGuard AI · Deterministic Temporal Intelligence · Signed by {clinicianName}
              </div>
            </div>
          </footer>

        </div>
      )}

      {/* Grand Judge Demo Presentation Modal */}
      <GrandJudgeDemoModal
        isOpen={isGrandDemoOpen}
        onClose={() => setIsGrandDemoOpen(false)}
      />

    </div>
  );
};
