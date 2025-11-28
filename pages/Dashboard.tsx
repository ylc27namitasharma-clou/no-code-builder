import React, { useEffect, useState } from 'react';
import { db } from '../services/mockDb';
import { Project, User, ProjectStatus, PaymentStatus } from '../types';
import { Layout } from '../components/Layout';
import { BarChart3, CheckCircle, Clock, DollarSign } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {
      const session = await db.getSession();
      if (!session) {
        navigate('/login');
        return;
      }
      setUser(session);
      
      // Welcome Logic
      if (session.first_login) {
        setWelcomeMessage(`Welcome ${session.full_name}!`);
        await db.updateUserFirstLogin(session.id);
      } else {
        setWelcomeMessage(`Welcome back ${session.full_name}!`);
      }

      // Fetch Projects
      const userProjects = await db.getProjects(session.id);
      setProjects(userProjects);
      setLoading(false);
    };

    init();
  }, [navigate]);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-primary">Loading...</div>;

  const stats = {
    total: projects.length,
    active: projects.filter(p => p.status === ProjectStatus.IN_PROGRESS).length,
    completed: projects.filter(p => p.status === ProjectStatus.COMPLETED).length,
    pendingPayment: projects
      .filter(p => p.payment_status !== PaymentStatus.PAID)
      .reduce((acc, curr) => acc + curr.amount, 0)
  };

  const recentProjects = [...projects]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  return (
    <Layout>
      <div className="space-y-8">
        {/* Welcome Message */}
        <div className="bg-white rounded-xl p-8 shadow-sm border-l-4 border-primary">
          <h1 className="text-3xl font-bold text-primary">{welcomeMessage}</h1>
          <p className="text-gray-500 mt-2">Here's what's happening with your projects today.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard 
            title="Total Projects" 
            value={stats.total} 
            icon={<BarChart3 className="text-blue-500" />} 
          />
          <StatCard 
            title="Active Projects" 
            value={stats.active} 
            icon={<Clock className="text-yellow-500" />} 
          />
          <StatCard 
            title="Pending Payments" 
            value={`₹${stats.pendingPayment.toLocaleString()}`} 
            icon={<DollarSign className="text-red-500" />} 
          />
          <StatCard 
            title="Completed" 
            value={stats.completed} 
            icon={<CheckCircle className="text-green-500" />} 
          />
        </div>

        {/* Recent Projects */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-800">Recent Projects</h2>
            <button onClick={() => navigate('/projects')} className="text-secondary hover:text-blue-700 font-medium">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Project Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentProjects.length > 0 ? (
                  recentProjects.map((project) => (
                    <tr key={project.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{project.project_name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">₹{project.amount.toLocaleString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={project.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                         <PaymentBadge status={project.payment_status} />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                      No projects yet. Start by adding one!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode }> = ({ title, value, icon }) => (
  <div className="bg-white p-6 rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.05)] hover:shadow-lg transition-shadow border border-gray-100">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-gray-500 text-sm font-medium">{title}</h3>
      <div className="p-2 bg-gray-50 rounded-lg">{icon}</div>
    </div>
    <p className="text-3xl font-bold text-gray-800">{value}</p>
  </div>
);

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const colors: Record<string, string> = {
    [ProjectStatus.NOT_STARTED]: 'bg-blue-100 text-blue-800',
    [ProjectStatus.IN_PROGRESS]: 'bg-yellow-100 text-yellow-800',
    [ProjectStatus.UNDER_REVIEW]: 'bg-orange-100 text-orange-800',
    [ProjectStatus.COMPLETED]: 'bg-green-100 text-green-800',
  };
  return <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${colors[status] || 'bg-gray-100'}`}>{status}</span>;
};

export const PaymentBadge: React.FC<{ status: string }> = ({ status }) => {
  const colors: Record<string, string> = {
    [PaymentStatus.UNPAID]: 'bg-red-100 text-red-800',
    [PaymentStatus.PARTIALLY_PAID]: 'bg-orange-100 text-orange-800',
    [PaymentStatus.PAID]: 'bg-green-100 text-green-800',
  };
  return <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${colors[status] || 'bg-gray-100'}`}>{status}</span>;
};