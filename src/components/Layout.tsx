import type { ReactNode } from 'react'
import { LayoutDashboard, Grid3x3, FileText, Upload, PlusCircle, Edit } from 'lucide-react'
import type { TabType } from '../types'

interface LayoutProps {
  children: ReactNode
  currentTab: TabType
  onTabChange: (tab: TabType) => void
}

const navItems: { id: TabType; label: string; icon: ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-5 w-5" /> },
  { id: 'monthly-editor', label: 'Monthly Editor', icon: <Edit className="h-5 w-5" /> },
  { id: 'data-entry', label: 'Data Entry', icon: <Grid3x3 className="h-5 w-5" /> },
  { id: 'quick-add', label: 'Quick Add', icon: <PlusCircle className="h-5 w-5" /> },
  { id: 'import', label: 'Import Data', icon: <Upload className="h-5 w-5" /> },
  { id: 'reports', label: 'Reports', icon: <FileText className="h-5 w-5" /> },
]

export function Layout({ children, currentTab, onTabChange }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 no-print shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-3">
            <div className="flex items-center gap-3">
              <img
                src="/epworth-logo.png"
                alt="Epworth Family Resources"
                className="h-16 w-auto"
              />
              <div className="border-l-2 border-[#E59323] pl-3 ml-2">
                <p className="text-xs text-[#1B3B5E] font-semibold tracking-wide uppercase">Foster Care Data Tracker</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-[#1B3B5E] no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`flex items-center gap-2 py-3 px-4 text-sm font-medium transition-all ${
                  currentTab === item.id
                    ? 'bg-[#E59323] text-white border-b-2 border-[#C67D1A]'
                    : 'text-gray-300 hover:text-white hover:bg-epworth-navy-light'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-[#1B3B5E] border-t border-epworth-navy-light mt-auto no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-sm text-gray-300">
            © {new Date().getFullYear()} Epworth Family Resources - Foster Care Data Tracker
          </p>
        </div>
      </footer>
    </div>
  )
}
