import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Receipt, CheckCircle, Users } from 'lucide-react';

export const Landing: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <div 
        className="relative bg-cover bg-center h-[600px] flex items-center"
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1497215728101-856f4ea42174?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80")'
        }}
      >
        <div className="absolute inset-0 bg-primary/80" /> {/* Overlay */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            Manage Your Freelance Projects Effortlessly
          </h1>
          <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
            Track projects, clients, invoices, and payments all in one place. Stay organized and get paid on time with FreelanceFlow.
          </p>
          <button 
            onClick={() => navigate('/signup')}
            className="bg-secondary hover:bg-blue-600 text-white font-bold py-4 px-8 rounded-lg text-lg transition-all transform hover:scale-105 shadow-lg"
          >
            Get Started Free
          </button>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard 
              icon={<BarChart3 className="h-8 w-8 text-secondary" />}
              title="Project Tracking"
              description="Keep all your projects organized in one intuitive dashboard."
            />
            <FeatureCard 
              icon={<Receipt className="h-8 w-8 text-secondary" />}
              title="Invoice Management"
              description="Generate, send, and track status of all your invoices."
            />
            <FeatureCard 
              icon={<CheckCircle className="h-8 w-8 text-secondary" />}
              title="Payment Status"
              description="Know exactly what's pending, paid, or overdue at a glance."
            />
            <FeatureCard 
              icon={<Users className="h-8 w-8 text-secondary" />}
              title="Client Database"
              description="Manage all your client information and history securely."
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-primary py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-blue-200 mb-4">
            &copy; {new Date().getFullYear()} FreelanceFlow. All rights reserved.
          </p>
          <button 
            onClick={() => navigate('/login')}
            className="text-white underline hover:text-accent transition-colors"
          >
            Already have an account? Login
          </button>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({ icon, title, description }) => (
  <div className="bg-white p-6 rounded-xl border border-blue-100 shadow-[0_2px_8px_rgba(0,0,0,0.05)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.1)] transition-shadow">
    <div className="mb-4 bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
    <p className="text-gray-600">{description}</p>
  </div>
);