import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { 
  Building2, FileText, Calculator, Bell, Printer, 
  Barcode, QrCode, Shield, Database, Activity, ArrowLeft 
} from 'lucide-react';
import { cn } from '../../utils/cn';

const navigationGroups = [
  {
    group: 'GENERAL',
    items: [
      { name: 'Pharmacy Info', to: '/settings/pharmacy', icon: Building2 },
      { name: 'Invoice', to: '/settings/invoice', icon: FileText },
      { name: 'Tax & GST', to: '/settings/tax', icon: Calculator },
    ]
  },
  {
    group: 'OPERATIONS',
    items: [
      { name: 'Notifications', to: '/settings/notifications', icon: Bell },
      { name: 'Printer', to: '/settings/printer', icon: Printer },
      { name: 'Barcode', to: '/settings/barcode', icon: Barcode },
      { name: 'QR Code', to: '/settings/qr', icon: QrCode },
    ]
  },
  {
    group: 'SYSTEM',
    items: [
      { name: 'Security', to: '/settings/security', icon: Shield },
      { name: 'Backup & Restore', to: '/settings/backup', icon: Database },
      { name: 'System Admin', to: '/settings/system', icon: Activity },
    ]
  }
];

const SettingsLayout = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full space-y-4 pb-12">
      {/* ── SETTINGS PAGE TOOLBAR ──────────────────────────── */}
      <div className="flex items-center justify-between pb-1 w-full">
        <button 
          type="button"
          onClick={() => navigate('/dashboard')} 
          aria-label="Back to dashboard"
          className="inline-flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-[#1E2226] rounded-lg shadow-xs border border-[#E2E8F0] dark:border-[#343A40] hover:bg-[#F5F7FA] dark:hover:bg-[#252A30] text-xs font-medium text-[#64748B] dark:text-[#A1AAB5] hover:text-[#1C2024] dark:hover:text-[#F5F5F5] transition-colors focus:outline-none focus:ring-2 focus:ring-[#991B1B] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </button>
      </div>

      {/* ── MAIN SETTINGS CONTAINER ────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-[200px_minmax(0,1fr)] gap-5 items-start w-full">
        {/* Settings Navigation Sidebar — Compact 200px width on desktop */}
        <aside className="w-full min-w-0">
          <nav 
            aria-label="Settings categories"
            className="bg-white dark:bg-[#1E2226] p-2 rounded-xl shadow-xs border border-[#E2E8F0] dark:border-[#343A40] flex flex-row lg:flex-col gap-2.5 overflow-x-auto lg:overflow-visible hide-scrollbar"
          >
            {navigationGroups.map((group) => (
              <div key={group.group} className="space-y-0.5 min-w-[180px] lg:min-w-0 flex-shrink-0 lg:flex-shrink">
                <div className="px-2.5 pt-1.5 pb-1 text-[10px] font-bold tracking-wider uppercase text-[#94A3B8] dark:text-[#7C8591] select-none">
                  {group.group}
                </div>
                <div className="space-y-0.5">
                  {group.items.map((item) => (
                    <NavLink
                      key={item.name}
                      to={item.to}
                      className={({ isActive }) =>
                        cn(
                          "flex items-center h-9 px-2.5 text-[13px] font-medium rounded-lg whitespace-nowrap transition-colors focus:outline-none focus:ring-2 focus:ring-[#991B1B]",
                          isActive
                            ? "bg-[#991B1B] text-white dark:bg-[#991B1B] dark:text-white font-semibold shadow-xs"
                            : "text-[#64748B] hover:bg-[#FEF2F2] hover:text-[#991B1B] dark:text-[#A1AAB5] dark:hover:bg-[#252A30] dark:hover:text-[#F5F5F5]"
                        )
                      }
                    >
                      <item.icon className="w-4 h-4 mr-2 flex-shrink-0" />
                      <span className="truncate">{item.name}</span>
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        {/* Settings Content Area — Expanded full available width */}
        <section aria-label="Settings content" className="w-full min-w-0">
          <div className="w-full bg-white dark:bg-[#1E2226] rounded-xl shadow-xs border border-[#E2E8F0] dark:border-[#343A40] min-h-[580px] p-5 sm:p-6 overflow-hidden">
            <Outlet />
          </div>
        </section>
      </div>
      
      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default SettingsLayout;
