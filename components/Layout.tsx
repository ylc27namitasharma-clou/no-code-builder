import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Briefcase, User, LogOut, Menu, X, Infinity } from 'lucide-react';
import { db } from '../services/mockDb';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const handleLogout = async () => {
    await db.signOut();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Projects', path: '/projects', icon: Briefcase },
    { label: 'Clients', path: '/clients', icon: Users },
    { label: 'Profile', path: '/profile', icon: User },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#0f172a] to-[#1e3a8a] text-white shadow-2xl">
      {/* Mystical Logo */}
      <div className="p-8 flex items-center justify-center border-b border-white/10">
        <div className="flex flex-col items-center">
          <div className="relative mb-2">
            <div className="absolute inset-0 bg-blue-400 blur-lg opacity-50 rounded-full"></div>
            <Infinity className="h-10 w-10 text-white relative z-10 animate-pulse" />
          </div>
          <span className="font-serif text-xl tracking-wider font-semibold bg-clip-text text-transparent bg-gradient-to-r from-blue-100 to-blue-300">
            FreelanceFlow
          </span>
        </div>
      </div>
      
      <div className="flex-1 py-8 px-4 space-y-3 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => {
                navigate(item.path);
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center px-4 py-3.5 rounded-xl transition-all duration-300 group relative overflow-hidden ${
                isActive
                  ? 'bg-white/15 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)] backdrop-blur-sm border border-white/10'
                  : 'text-blue-200 hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon 
                className={`h-5 w-5 mr-3 transition-transform duration-300 group-hover:scale-110 ${
                  isActive ? 'text-blue-300' : 'text-blue-400/70 group-hover:text-blue-300'
                }`} 
              />
              <span className="font-medium tracking-wide">{item.label}</span>
              {isActive && (
                <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-blue-400 rounded-l-full shadow-[0_0_8px_rgba(96,165,250,0.8)]"></div>
              )}
            </button>
          );
        })}
      </div>

      <div className="p-6 border-t border-white/10 bg-black/20">
        <button
          onClick={handleLogout}
          className="w-full flex items-center px-4 py-3 text-blue-300 hover:text-white hover:bg-red-500/20 rounded-xl transition-all duration-300 group"
        >
          <LogOut className="h-5 w-5 mr-3 group-hover:rotate-180 transition-transform duration-500" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <div className="hidden md:block w-72 fixed h-full z-30">
        <SidebarContent />
      </div>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full bg-[#0f172a] text-white z-40 px-4 h-16 flex items-center justify-between shadow-lg">
        <div className="flex items-center">
          <Infinity className="h-6 w-6 text-blue-400 mr-2" />
          <span className="font-serif font-bold text-lg">FreelanceFlow</span>
        </div>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-md hover:bg-white/10 focus:outline-none"
        >
          {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-[#0f172a] h-full shadow-2xl">
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <button
                className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <X className="h-6 w-6 text-white" />
              </button>
            </div>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full md:ml-72 p-6 md:p-10 pt-24 md:pt-10 transition-all duration-200">
        <div className="max-w-7xl mx-auto space-y-6">
          {children}
        </div>
      </main>
    </div>
  );
};