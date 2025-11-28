import React, { useEffect, useState } from 'react';
import { db } from '../services/mockDb';
import { Project, Client, ProjectStatus, PaymentStatus, ClientStatus, ClientPaymentStatus } from '../types';
import { Layout } from '../components/Layout';
import { StatusBadge, PaymentBadge } from './Dashboard';
import { Plus, Search, Filter, Calendar, Edit2, Trash2, Building, Briefcase } from 'lucide-react';

export const Projects: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  
  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');

  const fetchData = async () => {
    const user = await db.getSession();
    if (user) {
      const [p, c] = await Promise.all([
        db.getProjects(user.id),
        db.getClients(user.id)
      ]);
      setProjects(p);
      setClients(c);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this project? This action cannot be undone.")) {
      await db.deleteProject(id);
      fetchData();
    }
  };

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.project_name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    const matchesPayment = paymentFilter === 'All' || p.payment_status === paymentFilter;
    return matchesSearch && matchesStatus && matchesPayment;
  });

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
            <p className="text-gray-500 mt-1">Manage and track your freelance work</p>
          </div>
          <button 
            onClick={() => { setEditingProject(null); setIsModalOpen(true); }}
            className="flex items-center bg-primary hover:bg-blue-800 text-white px-5 py-2.5 rounded-lg transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add New Project
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search projects..." 
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-4">
             <select 
              className="border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-secondary bg-white"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              {Object.values(ProjectStatus).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select 
              className="border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-secondary bg-white"
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
            >
              <option value="All">All Payments</option>
              {Object.values(PaymentStatus).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
             <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.length > 0 ? (
              filteredProjects.map(project => {
                const client = clients.find(c => c.id === project.client_id);
                return (
                  <div key={project.id} className="bg-white rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.12)] transition-all duration-300 p-6 border border-gray-100 flex flex-col group">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-bold text-lg text-gray-900 truncate pr-4" title={project.project_name}>{project.project_name}</h3>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => { setEditingProject(project); setIsModalOpen(true); }} className="p-1.5 text-gray-400 hover:text-secondary hover:bg-blue-50 rounded-md transition-colors">
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(project.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-500 mb-6 line-clamp-2 min-h-[40px]">{project.description || 'No description provided.'}</p>
                    
                    <div className="space-y-3 mb-6 bg-gray-50 p-4 rounded-lg">
                      <div className="flex justify-between text-sm items-center">
                        <span className="text-gray-500 flex items-center"><Building className="h-3 w-3 mr-1"/> Client</span>
                        <span className="font-medium text-gray-900">{client?.name || 'Unknown'}</span>
                      </div>
                      <div className="flex justify-between text-sm items-center">
                        <span className="text-gray-500 flex items-center"><Calendar className="h-3 w-3 mr-1"/> Deadline</span>
                        <span className="font-medium text-gray-900">{project.deadline}</span>
                      </div>
                    </div>

                    <div className="mt-auto flex justify-between items-center pt-4 border-t border-gray-100">
                      <div className="flex flex-col">
                         <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">Status</span>
                         <StatusBadge status={project.status} />
                      </div>
                      <div className="text-right">
                         <span className="block text-lg font-bold text-gray-900">₹{project.amount.toLocaleString()}</span>
                         <PaymentBadge status={project.payment_status} />
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full py-16 text-center bg-white rounded-xl border border-dashed border-gray-300 flex flex-col items-center justify-center">
                <div className="h-16 w-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                  <Briefcase className="h-8 w-8 text-blue-400" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">No projects yet</h3>
                <p className="mt-2 text-gray-500 max-w-sm">Get started by adding your first project to track your progress and payments.</p>
                <button 
                  onClick={() => { setEditingProject(null); setIsModalOpen(true); }}
                  className="mt-6 text-primary font-medium hover:text-blue-800 hover:underline"
                >
                  Create a Project &rarr;
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {isModalOpen && (
        <ProjectModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          project={editingProject} 
          clients={clients}
          onSave={fetchData}
        />
      )}
    </Layout>
  );
};

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project | null;
  clients: Client[];
  onSave: () => void;
}

const ProjectModal: React.FC<ProjectModalProps> = ({ isOpen, onClose, project, clients, onSave }) => {
  // State handles clientName directly for the input, not client_id
  const [clientName, setClientName] = useState('');
  
  const [formData, setFormData] = useState<Partial<Project>>({
    project_name: '',
    description: '',
    amount: 0,
    start_date: new Date().toISOString().split('T')[0],
    deadline: '',
    status: ProjectStatus.NOT_STARTED,
    payment_status: PaymentStatus.UNPAID
  });

  useEffect(() => {
    if (project) {
      setFormData(project);
      const existingClient = clients.find(c => c.id === project.client_id);
      if (existingClient) {
        setClientName(existingClient.name);
      }
    } else {
       setFormData({
        project_name: '',
        description: '',
        amount: 0,
        start_date: new Date().toISOString().split('T')[0],
        deadline: '',
        status: ProjectStatus.NOT_STARTED,
        payment_status: PaymentStatus.UNPAID
       });
       setClientName('');
    }
  }, [project, clients]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = await db.getSession();
    if (!user) return;

    if (!clientName.trim()) {
      alert("Client Name is required");
      return;
    }

    if (new Date(formData.deadline!) < new Date(formData.start_date!)) {
      alert("Deadline cannot be before start date");
      return;
    }

    // Handle Client Logic: Find or Create
    let finalClientId = '';
    const normalizedName = clientName.trim();
    const existingClient = clients.find(c => c.name.toLowerCase() === normalizedName.toLowerCase());

    if (existingClient) {
      finalClientId = existingClient.id;
    } else {
      // Create new client automatically
      const newClient = await db.createClient({ 
        name: normalizedName, 
        user_id: user.id,
        email: '', 
        phone: '', 
        company: '',
        status: ClientStatus.ACTIVE,
        payment_status: ClientPaymentStatus.VERIFIED,
      });
      finalClientId = newClient.id;
    }

    if (project) {
      await db.updateProject({ ...project, ...formData, client_id: finalClientId } as Project);
    } else {
      await db.createProject({ ...formData, client_id: finalClientId, user_id: user.id } as any);
    }
    onSave();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto transform transition-all">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-xl">
          <h2 className="text-xl font-bold text-gray-800">{project ? 'Edit Project' : 'Add New Project'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><span className="text-2xl">&times;</span></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Project Name*</label>
              <input 
                type="text" 
                required 
                className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary focus:border-transparent transition-all" 
                value={formData.project_name} 
                onChange={e => setFormData({...formData, project_name: e.target.value})} 
                placeholder="e.g. Website Redesign"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Client Name*</label>
              <input 
                type="text" 
                required 
                list="client-suggestions"
                className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary focus:border-transparent transition-all" 
                value={clientName} 
                onChange={e => setClientName(e.target.value)} 
                placeholder="Type client name..."
              />
              <datalist id="client-suggestions">
                {clients.map(c => <option key={c.id} value={c.name} />)}
              </datalist>
              <p className="text-xs text-gray-500 mt-1">Select existing or type new to create.</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Amount (₹)*</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-500">₹</span>
                <input 
                  type="number" 
                  min="0" 
                  required 
                  className="w-full border border-gray-300 rounded-lg p-2.5 pl-8 focus:ring-2 focus:ring-primary focus:border-transparent transition-all" 
                  value={formData.amount} 
                  onChange={e => setFormData({...formData, amount: Number(e.target.value)})} 
                />
              </div>
            </div>
             <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Payment Status</label>
              <select 
                className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary focus:border-transparent transition-all" 
                value={formData.payment_status} 
                onChange={e => setFormData({...formData, payment_status: e.target.value as PaymentStatus})}
              >
                {Object.values(PaymentStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Start Date*</label>
              <input 
                type="date" 
                required 
                className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary focus:border-transparent transition-all" 
                value={formData.start_date} 
                onChange={e => setFormData({...formData, start_date: e.target.value})} 
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Deadline*</label>
              <input 
                type="date" 
                required 
                className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary focus:border-transparent transition-all" 
                value={formData.deadline} 
                onChange={e => setFormData({...formData, deadline: e.target.value})} 
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Status</label>
            <select 
              className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary focus:border-transparent transition-all" 
              value={formData.status} 
              onChange={e => setFormData({...formData, status: e.target.value as ProjectStatus})}
            >
              {Object.values(ProjectStatus).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
            <textarea 
              className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary focus:border-transparent transition-all h-24 resize-none" 
              value={formData.description} 
              onChange={e => setFormData({...formData, description: e.target.value})}
              placeholder="Project details..."
            ></textarea>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-6 py-2.5 text-gray-700 hover:bg-gray-100 rounded-lg font-medium transition-colors">Cancel</button>
            <button type="submit" className="px-6 py-2.5 bg-primary text-white rounded-lg hover:bg-blue-800 font-medium shadow-md transition-all transform hover:-translate-y-0.5">Save Project</button>
          </div>
        </form>
      </div>
    </div>
  );
};