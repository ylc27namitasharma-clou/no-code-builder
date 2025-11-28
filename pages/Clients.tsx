import React, { useEffect, useState } from 'react';
import { db } from '../services/mockDb';
import { Client, ClientStatus, ClientPaymentStatus } from '../types';
import { Layout } from '../components/Layout';
import { Plus, Search, Edit2, Trash2, Mail, Phone, Building, CheckCircle, AlertTriangle, XCircle, Clock } from 'lucide-react';

export const Clients: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [search, setSearch] = useState('');

  const fetchClients = async () => {
    const user = await db.getSession();
    if (user) {
      setClients(await db.getClients(user.id));
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this client?")) {
      await db.deleteClient(id);
      fetchClients();
    }
  };

  const filtered = clients.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.company.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Clients</h1>
            <p className="text-gray-500 mt-1">Manage relationships and client details</p>
          </div>
          <button 
            onClick={() => { setEditingClient(null); setIsModalOpen(true); }}
            className="bg-primary hover:bg-blue-800 text-white px-6 py-3 rounded-xl flex items-center shadow-lg transform hover:-translate-y-0.5 transition-all"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add New Client
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search clients by name or company..." 
            className="w-full md:w-96 pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-secondary shadow-sm transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.length > 0 ? filtered.map(client => (
            <div key={client.id} className="bg-white rounded-xl shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-6 border border-gray-100 hover:shadow-[0_8px_24px_rgba(0,0,0,0.1)] transition-all duration-300 group">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-gray-900 leading-tight">{client.name}</h3>
                  <p className="text-sm text-secondary font-medium mt-1">{client.company}</p>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setEditingClient(client); setIsModalOpen(true); }} className="p-2 text-gray-400 hover:text-secondary hover:bg-blue-50 rounded-lg transition-colors">
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDelete(client.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              <div className="flex gap-2 mb-6">
                <ClientStatusBadge status={client.status || ClientStatus.ACTIVE} />
                <ClientPaymentBadge status={client.payment_status || ClientPaymentStatus.VERIFIED} />
              </div>
              
              <div className="space-y-3 pt-4 border-t border-gray-50">
                <div className="flex items-center text-sm text-gray-600">
                  <Mail className="h-4 w-4 mr-3 text-gray-400" />
                  {client.email}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Phone className="h-4 w-4 mr-3 text-gray-400" />
                  {client.phone || 'N/A'}
                </div>
                 <div className="flex items-center text-sm text-gray-600">
                  <Building className="h-4 w-4 mr-3 text-gray-400" />
                  {client.company || 'N/A'}
                </div>
              </div>
            </div>
          )) : (
            <div className="col-span-full py-12 text-center text-gray-500 bg-white rounded-xl border border-dashed border-gray-300">
              <p>No clients found. Add your first client to get started.</p>
            </div>
          )}
        </div>
      </div>

      {isModalOpen && (
        <ClientModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          client={editingClient}
          onSave={fetchClients}
        />
      )}
    </Layout>
  );
};

const ClientStatusBadge: React.FC<{ status: ClientStatus }> = ({ status }) => {
  const styles = {
    [ClientStatus.ACTIVE]: 'bg-green-100 text-green-700 border-green-200',
    [ClientStatus.INACTIVE]: 'bg-gray-100 text-gray-600 border-gray-200',
    [ClientStatus.LEAD]: 'bg-blue-100 text-blue-700 border-blue-200',
  };
  return (
    <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${styles[status] || styles[ClientStatus.ACTIVE]}`}>
      {status}
    </span>
  );
};

const ClientPaymentBadge: React.FC<{ status: ClientPaymentStatus }> = ({ status }) => {
  const styles = {
    [ClientPaymentStatus.VERIFIED]: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    [ClientPaymentStatus.PENDING]: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    [ClientPaymentStatus.OVERDUE]: 'bg-red-100 text-red-700 border-red-200',
  };
  return (
    <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${styles[status] || styles[ClientPaymentStatus.VERIFIED]}`}>
      {status}
    </span>
  );
};

const ClientModal: React.FC<{ isOpen: boolean; onClose: () => void; client: Client | null; onSave: () => void }> = ({ isOpen, onClose, client, onSave }) => {
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    phone: '', 
    company: '',
    status: ClientStatus.ACTIVE,
    payment_status: ClientPaymentStatus.VERIFIED
  });

  useEffect(() => {
    if (client) {
      setFormData({
        name: client.name,
        email: client.email,
        phone: client.phone,
        company: client.company,
        status: client.status || ClientStatus.ACTIVE,
        payment_status: client.payment_status || ClientPaymentStatus.VERIFIED
      });
    } else {
      setFormData({ 
        name: '', 
        email: '', 
        phone: '', 
        company: '',
        status: ClientStatus.ACTIVE,
        payment_status: ClientPaymentStatus.VERIFIED
      });
    }
  }, [client]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = await db.getSession();
    if (!user) return;

    if (client) {
      await db.updateClient({ ...client, ...formData });
    } else {
      await db.createClient({ ...formData, user_id: user.id });
    }
    onSave();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">{client ? 'Edit Client' : 'Add New Client'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><XCircle className="h-6 w-6" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Client Name*</label>
              <input type="text" required className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary focus:border-transparent" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>
            
            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Status</label>
              <select className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as ClientStatus})}>
                {Object.values(ClientStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            
            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Payment Status</label>
              <select className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary" value={formData.payment_status} onChange={e => setFormData({...formData, payment_status: e.target.value as ClientPaymentStatus})}>
                {Object.values(ClientPaymentStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
              <input type="email" required className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            </div>
            
            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Phone</label>
              <input type="tel" className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
            </div>
            
            <div className="col-span-2 md:col-span-1">
              <label className="block text-sm font-semibold text-gray-700 mb-1">Company</label>
              <input type="text" className="w-full border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-primary" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} />
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-5 py-2.5 text-gray-700 hover:bg-gray-100 rounded-lg font-medium transition-colors">Cancel</button>
            <button type="submit" className="px-5 py-2.5 bg-primary text-white rounded-lg hover:bg-blue-800 font-medium shadow-md">Save Client</button>
          </div>
        </form>
      </div>
    </div>
  );
};