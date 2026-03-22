import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  FlaskConical, 
  Search, 
  Settings, 
  FileText, 
  ShieldCheck, 
  Database,
  BarChart3,
  Activity
} from 'lucide-react'

interface SidebarItemProps {
  icon: React.ElementType
  label: string
  href: string
  active?: boolean
}

const SidebarItem = ({ icon: Icon, label, href, active }: SidebarItemProps) => (
  <Link
    to={href}
    className={`sidebar-link ${active ? 'active' : ''}`}
  >
    <Icon className="h-4 w-4" />
    <span className="text-sm font-medium">{label}</span>
  </Link>
)

export function MainLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation()

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/" },
    { icon: FlaskConical, label: "RAG Playground", href: "/playground" },
    { icon: Search, label: "Trace IDE", href: "/trace" },
    { icon: FileText, label: "Documents", href: "/documents" },
    { icon: Database, label: "Projects", href: "/projects" },
    { icon: BarChart3, label: "Burn Monitoring", href: "/monitoring" },
    { icon: ShieldCheck, label: "Governance", href: "/governance" },
    { icon: Settings, label: "Settings", href: "/settings" },
  ]

  return (
    <div className="flex h-screen w-full bg-[var(--background)]">
      {/* Sidebar */}
      <div className="hidden border-r border-[var(--card-border)] bg-[var(--card)] md:block w-64 lg:w-72">
        <div className="flex h-full flex-col gap-2">
          <div className="flex h-14 items-center border-b border-[var(--card-border)] px-6">
            <Link to="/" className="flex items-center gap-2 font-bold text-[var(--foreground)]">
              <div className="h-8 w-8 rounded-lg bg-[var(--primary)] flex items-center justify-center shadow-lg shadow-[var(--primary-glow)]">
                <Activity className="text-white h-5 w-5" />
              </div>
              <span className="tracking-tight">Context-Lens</span>
            </Link>
          </div>
          <div className="flex-1 overflow-auto py-6">
            <nav className="grid items-start px-4 gap-1">
              {navItems.map((item) => (
                <SidebarItem 
                  key={item.href} 
                  {...item} 
                  active={location.pathname === item.href} 
                />
              ))}
            </nav>
          </div>
          
          <div className="p-4">
            <div className="glass-panel p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-wider">System Health</span>
                <span className="text-[10px] font-bold text-green-500">OPTIMAL</span>
              </div>
              <div className="h-1.5 w-full bg-[var(--accent)] rounded-full overflow-hidden">
                <div className="bg-green-500 h-full w-[92%] transition-all duration-1000" />
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <header className="flex h-14 items-center justify-between border-b border-[var(--card-border)] bg-[var(--card)]/50 backdrop-blur-md px-8 sticky top-0 z-10">
          <h1 className="text-sm font-bold text-[var(--muted)] uppercase tracking-widest">
            {location.pathname === "/" ? "Overview" : location.pathname.substring(1)}
          </h1>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent)] border border-[var(--card-border)]">
              <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[11px] font-semibold text-[var(--foreground)]">Alpha-Stream</span>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  )
}
