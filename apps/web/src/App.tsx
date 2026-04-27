import React, { useState, useMemo, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { PlusCircle, Loader2, Download, Trash, CheckCircle, LayoutDashboard, FileText, Package, Users, Settings as SettingsIcon, Search, Bell, Sun, Moon, Leaf, Zap, Mail, FileBarChart, X } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useAuth } from './context/AuthContext';
import { Login } from './pages/Login';

const api = axios.create({ baseURL: 'http://localhost:5000/api/v1' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ---------- FETCHERS & API HOOKS ----------
const fetchInvoices = async () => { const { data } = await api.get('/invoice'); return data.data; };
const createInvoice = async (payload: any) => { const { data } = await api.post('/invoice', payload, { headers: { 'Idempotency-Key': crypto.randomUUID() } }); return data.data; };
const fetchItems = async () => { const { data } = await api.get('/items'); return data.data; };
const createItem = async (payload: any) => { const { data } = await api.post('/items', payload); return data.data; };
const fetchCustomers = async () => { const { data } = await api.get('/customer'); return data.data; };
const createCustomer = async (payload: any) => { const { data } = await api.post('/customer', payload); return data.data; };

// ---------- DASHBOARD COMPONENT ----------
const Dashboard = () => {
  const navigate = useNavigate();
  const { data: invoices, isLoading } = useQuery({ queryKey: ['invoices'], queryFn: fetchInvoices });
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  
  return (
    <div className="slide-up">
      <div className="kpi-grid">
        <div className="glass-panel kpi-card">
          <div className="kpi-title">Total Invoiced</div>
          <div className="kpi-value">₹15,400</div>
          <div className="kpi-trend trend-up">+12% from last month</div>
          <div className="kpi-chart" style={{ color: 'var(--accent)' }}>
            <svg viewBox="0 0 100 30"><path d="M0 30 Q 20 10, 40 20 T 80 10 T 100 5 L 100 30 Z" fill="currentColor" stroke="none"/></svg>
          </div>
        </div>
        <div className="glass-panel kpi-card">
          <div className="kpi-title">Collected</div>
          <div className="kpi-value">₹12,800</div>
          <div className="kpi-trend trend-up">+12% from last month</div>
          <div className="kpi-chart" style={{ color: 'var(--accent)' }}>
            <svg viewBox="0 0 100 30"><path d="M0 30 Q 20 20, 50 15 T 80 5 T 100 0 L 100 30 Z" fill="currentColor" stroke="none"/></svg>
          </div>
        </div>
        <div className="glass-panel kpi-card">
          <div className="kpi-title">Pending</div>
          <div className="kpi-value">₹2,600</div>
          <div className="kpi-trend trend-down">-10% from last month</div>
          <div className="kpi-chart" style={{ color: '#f59e0b' }}>
            <svg viewBox="0 0 100 30"><path d="M0 20 Q 30 10, 60 25 T 100 20 L 100 30 Z" fill="currentColor" stroke="none"/></svg>
          </div>
        </div>
        <div className="glass-panel kpi-card">
          <div className="kpi-title">Net Profit</div>
          <div className="kpi-value">₹9,200</div>
          <div className="kpi-trend trend-up">+26% from last month</div>
          <div className="kpi-chart" style={{ color: 'var(--accent)' }}>
            <svg viewBox="0 0 100 30"><path d="M0 25 Q 20 5, 50 15 T 100 0 L 100 30 Z" fill="currentColor" stroke="none"/></svg>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2>Invoice History</h2>
            <Link to="/invoices/new" className="btn btn-primary" style={{ textDecoration: 'none' }}>
              <PlusCircle size={18} /> New Invoice
            </Link>
          </div>
          
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Status</th>
                <th>Grand Total</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', opacity: 0.5, padding: '40px' }}><Loader2 className="animate-spin" style={{ display: 'inline' }} /> Loading...</td></tr>
              ) : (!invoices || invoices.length === 0) ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', opacity: 0.5, padding: '40px' }}>No invoices found. Click 'New Invoice' to generate one.</td></tr>
              ) : (
                invoices.map((inv: any) => (
                  <tr key={inv._id} onClick={() => setSelectedInvoice(inv)} style={{ cursor: 'pointer', transition: 'background-color 0.2s' }} className="hover-row">
                    <td style={{ fontFamily: 'monospace' }}>{inv.invoiceNumber}</td>
                    <td>{inv.customer?.name}</td>
                    <td>{new Date(inv.createdAt).toLocaleDateString()}</td>
                    <td>
                      <span className={`badge badge-${inv.status === 'pdf_ready' || inv.status === 'sent' || inv.status === 'viewed' ? 'Paid' : (inv.status === 'pdf_pending' ? 'Pending' : 'Draft')}`}>
                        {inv.status === 'pdf_ready' || inv.status === 'sent' || inv.status === 'viewed' ? 'Paid' : (inv.status === 'pdf_pending' ? 'Processing' : 'Draft')}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>₹{(inv.totalMinor / 100).toFixed(2)}</td>
                    <td>
                      <a href={`http://localhost:5000/api/v1/invoice/${inv._id}/download`} onClick={e => e.stopPropagation()} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '12px', zIndex: 2, position: 'relative' }}>
                        <Download size={12} />
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div>
          {/* Quick Actions Panel replacing the unused Subscription panel */}
          <div className="glass-panel side-panel">
            <h3 className="side-panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Zap size={18} color="var(--accent)" /> Quick Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }} onClick={() => navigate('/invoices/new')}>
                <FileText size={16} /> Create Invoice
              </button>
              <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }} onClick={() => navigate('/customers')}>
                <Users size={16} /> Add Customer
              </button>
              <button className="btn btn-secondary" style={{ justifyContent: 'flex-start' }} onClick={() => navigate('/reports')}>
                <FileBarChart size={16} /> Financial Report
              </button>
            </div>
          </div>

          <div className="glass-panel side-panel">
            <h3 className="side-panel-title">Recent Activity</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <FileText size={16} color="var(--text-muted)" />
                <span>Invoice #INV-2025001 generated</span>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <Users size={16} color="var(--text-muted)" />
                <span>New customer added: Emily White</span>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <Mail size={16} color="var(--text-muted)" />
                <span>Email dispatched to Rohan Sharma</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {selectedInvoice && (
        <div className="modal-overlay" onClick={() => setSelectedInvoice(null)}>
          <div className="modal-content" style={{ width: '600px', maxWidth: '90vw' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Invoice <span style={{ opacity: 0.7, fontFamily: 'monospace' }}>#{selectedInvoice.invoiceNumber}</span></h2>
              <button className="modal-close" onClick={() => setSelectedInvoice(null)}><X size={20} /></button>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '25px', padding: '15px', background: 'rgba(0,0,0,0.02)', borderRadius: '8px', border: '1px solid var(--table-border)' }}>
              <div>
                <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Billed To</p>
                <p style={{ margin: 0, fontWeight: 600 }}>{selectedInvoice.customer?.name}</p>
                <p style={{ margin: 0, fontSize: '0.9rem' }}>{selectedInvoice.customer?.email}</p>
                <p style={{ margin: 0, fontSize: '0.9rem' }}>{selectedInvoice.customer?.phone}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Invoice Date</p>
                <p style={{ margin: 0, fontWeight: 600 }}>{new Date(selectedInvoice.createdAt).toLocaleDateString()}</p>
                <span style={{ marginTop: '10px', display: 'inline-block' }} className={`badge badge-${selectedInvoice.status === 'pdf_ready' || selectedInvoice.status === 'sent' || selectedInvoice.status === 'viewed' ? 'Paid' : (selectedInvoice.status === 'pdf_pending' ? 'Pending' : 'Draft')}`}>
                  {selectedInvoice.status === 'pdf_ready' || selectedInvoice.status === 'sent' || selectedInvoice.status === 'viewed' ? 'Paid' : (selectedInvoice.status === 'pdf_pending' ? 'Processing' : 'Draft')}
                </span>
              </div>
            </div>

            <h3 style={{ fontSize: '1rem', marginBottom: '10px', borderBottom: '1px solid var(--table-border)', paddingBottom: '8px' }}>Line Items</h3>
            <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
              <table className="data-table" style={{ fontSize: '0.9rem' }}>
                <thead><tr><th style={{ background: 'transparent' }}>Item</th><th style={{ background: 'transparent' }}>Qty</th><th style={{ background: 'transparent', textAlign: 'right' }}>Price</th></tr></thead>
                <tbody>
                  {selectedInvoice.lineItems?.map((item: any, idx: number) => (
                    <tr key={idx}>
                      <td>{item.name}</td>
                      <td>{item.quantity}</td>
                      <td style={{ textAlign: 'right' }}>₹{(item.unitPriceMinor / 100).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ textAlign: 'right', marginTop: '20px', paddingTop: '15px', borderTop: '1px dashed var(--table-border)', fontSize: '1.2rem' }}>
              Total Amount: <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>₹{(selectedInvoice.totalMinor / 100).toFixed(2)}</span>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setSelectedInvoice(null)}>Close</button>
              <a href={`http://localhost:5000/api/v1/invoice/${selectedInvoice._id}/download`} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Download size={16} /> Download PDF
              </a>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

// ---------- ITEMS PAGE COMPONENT ----------
const ItemsPage = () => {
  const queryClient = useQueryClient();
  const { data: items, isLoading } = useQuery({ queryKey: ['items'], queryFn: fetchItems });
  
  const mutation = useMutation({
    mutationFn: createItem,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['items'] })
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', price: '' });

  const submitItem = () => {
    if (!newItem.name) return;
    const price = parseFloat(newItem.price || "0");
    
    mutation.mutate({
      name: newItem.name,
      unitPriceMinor: Math.round(price * 100),
      defaultGstRateBps: 500, // Default 5%
    });
    setIsModalOpen(false);
    setNewItem({ name: '', price: '' });
  };

  return (
    <div className="glass-panel slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Product Inventory</h2>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)} disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 size={18} className="animate-spin" /> : <PlusCircle size={18} />} 
          {mutation.isPending ? "Adding..." : "Add New Item"}
        </button>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>Item Name</th>
            <th>Base Price</th>
            <th>Default GST %</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            <tr><td colSpan={4} style={{ textAlign: 'center', padding: '40px' }}><Loader2 className="animate-spin" style={{ display: 'inline' }} /> Loading inventory...</td></tr>
          ) : (!items || items.length === 0) ? (
            <tr><td colSpan={4} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No items found in inventory. Click 'Add New Item'.</td></tr>
          ) : (
            items.map((item: any) => (
              <tr key={item._id}>
                <td style={{ fontWeight: 500 }}>{item.name}</td>
                <td>₹{item.unitPriceMinor / 100}</td>
                <td>{item.defaultGstRateBps ? (item.defaultGstRateBps / 100) : 0}%</td>
                <td><span className="badge badge-Paid">Active</span></td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Add New Item</h2>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}><X size={20} /></button>
            </div>
            <div className="form-group">
              <label className="form-label">Item Name</label>
              <input type="text" className="form-input" placeholder="e.g. Avocado Toast" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">Base Price (₹)</label>
              <input type="number" className="form-input" placeholder="0.00" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} />
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submitItem} disabled={!newItem.name}>Save Item</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ---------- CUSTOMERS PAGE COMPONENT ----------
const CustomersPage = () => {
  const queryClient = useQueryClient();
  const { data: customers, isLoading } = useQuery({ queryKey: ['customers'], queryFn: fetchCustomers });
  
  const mutation = useMutation({
    mutationFn: createCustomer,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['customers'] })
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', email: '', phone: '' });

  const submitCustomer = () => {
    if (!newCustomer.name) return;
    mutation.mutate({ ...newCustomer, status: 'Active' });
    setIsModalOpen(false);
    setNewCustomer({ name: '', email: '', phone: '' });
  };

  return (
    <div className="glass-panel slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Customer Directory</h2>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)} disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 size={18} className="animate-spin" /> : <PlusCircle size={18} />} 
          {mutation.isPending ? "Adding..." : "Add Customer"}
        </button>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
             <tr><td colSpan={4} style={{ textAlign: 'center', padding: '40px' }}><Loader2 className="animate-spin" style={{ display: 'inline' }} /> Loading customers...</td></tr>
          ) : (!customers || customers.length === 0) ? (
             <tr><td colSpan={4} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No customers found. Click 'Add Customer'.</td></tr>
          ) : (
            customers.map((c: any) => (
              <tr key={c._id}>
                <td style={{ fontWeight: 500 }}>{c.name}</td>
                <td>{c.email || '-'}</td>
                <td>{c.phone || '-'}</td>
                <td><span className={`badge ${c.status === 'Active' ? 'badge-Paid' : 'badge-Draft'}`}>{c.status}</span></td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Add Customer</h2>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}><X size={20} /></button>
            </div>
            <div className="form-group">
              <label className="form-label">Customer Name</label>
              <input type="text" className="form-input" placeholder="Rohan Sharma" value={newCustomer.name} onChange={e => setNewCustomer({...newCustomer, name: e.target.value})} autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-input" placeholder="rohan@example.com" value={newCustomer.email} onChange={e => setNewCustomer({...newCustomer, email: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input type="tel" className="form-input" placeholder="+91 9876543210" value={newCustomer.phone} onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})} />
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submitCustomer} disabled={!newCustomer.name}>Save Customer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ---------- SETTINGS PAGE COMPONENT ----------
const SettingsPage = () => {
  return (
    <div className="slide-up dashboard-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
      <div className="glass-panel">
        <h3 style={{ marginBottom: '20px', borderBottom: '1px solid var(--table-border)', paddingBottom: '10px' }}>Business Profile</h3>
        <div className="form-group">
          <label className="form-label">Business Name</label>
          <input type="text" className="form-input" defaultValue="HealthyChef" />
        </div>
        <div className="form-group">
          <label className="form-label">Support Email</label>
          <input type="email" className="form-input" defaultValue="billing@healthychef.com" />
        </div>
        <div className="form-group">
          <label className="form-label">Business Address</label>
          <input type="text" className="form-input" defaultValue="1st Main, Bengaluru, Karnataka 560001, IN" />
        </div>
        <button className="btn btn-primary" style={{ marginTop: '10px' }}>Save Profile</button>
      </div>
      
      <div className="glass-panel">
        <h3 style={{ marginBottom: '20px', borderBottom: '1px solid var(--table-border)', paddingBottom: '10px' }}>Tax & Currency</h3>
        <div className="form-group">
          <label className="form-label">Default Currency</label>
          <select className="form-input">
            <option>INR (₹)</option>
            <option>USD ($)</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">GST/Tax Registration Number</label>
          <input type="text" className="form-input" defaultValue="29XXXXX1234X1Z5" />
        </div>
        <button className="btn btn-primary" style={{ marginTop: '10px' }}>Save Preferences</button>
      </div>
    </div>
  );
};


// ---------- REPORTS PAGE COMPONENT ----------
const ReportsPage = () => {
  const handleExportCSV = () => {
    // Generate CSV from the mock data displayed on the page
    const csvRows = [
      "Tax Bracket,Taxable Amount (INR),Tax Collected (INR)",
      "GST 5%,45200,2260",
      "GST 12%,18500,2220",
      "Exempt 0%,5000,0",
      "",
      "Aging Period,Invoice Count,Amount Outstanding (INR)",
      "1 - 15 Days,3,1200",
      "16 - 30 Days,1,1400",
      "> 30 Days,0,0"
    ];
    
    const csvContent = csvRows.join("\\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "healthychef_financial_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Financial Reports</h2>
        <button className="btn btn-primary" onClick={handleExportCSV}><Download size={18} /> Export CSV</button>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="glass-panel">
          <h3 style={{ marginBottom: '20px', borderBottom: '1px solid var(--table-border)', paddingBottom: '10px' }}>Tax Summary (Current Quarter)</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Tax Bracket</th>
                <th>Taxable Amount</th>
                <th>Tax Collected</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>GST 5%</td>
                <td>₹45,200</td>
                <td><span style={{ color: '#f59e0b', fontWeight: 600 }}>₹2,260</span></td>
              </tr>
              <tr>
                <td>GST 12%</td>
                <td>₹18,500</td>
                <td><span style={{ color: '#f59e0b', fontWeight: 600 }}>₹2,220</span></td>
              </tr>
              <tr>
                <td>Exempt 0%</td>
                <td>₹5,000</td>
                <td><span style={{ color: '#f59e0b', fontWeight: 600 }}>₹0</span></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="glass-panel">
          <h3 style={{ marginBottom: '20px', borderBottom: '1px solid var(--table-border)', paddingBottom: '10px' }}>Aging Receivables</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Period</th>
                <th>Invoice Count</th>
                <th>Amount Outstanding</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1 - 15 Days</td>
                <td>3</td>
                <td>₹1,200</td>
              </tr>
              <tr>
                <td>16 - 30 Days</td>
                <td>1</td>
                <td>₹1,400</td>
              </tr>
              <tr>
                <td>&gt; 30 Days</td>
                <td>0</td>
                <td><span style={{ color: 'var(--success)' }}>₹0</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};


// Hardcoded MENU_DB is removed, using database items directly

// ---------- INVOICE BUILDER COMPONENT ----------
const InvoiceBuilder = () => {
  const queryClient = useQueryClient();
  const { data: dbItems = [] } = useQuery({ queryKey: ['items'], queryFn: fetchItems });
  const mutation = useMutation({
    mutationFn: createInvoice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    }
  });

  const [customer, setCustomer] = useState({
    name: 'Rohan Sharma', email: 'aryamishra828@gmail.com', phone: '+919321816075',
    address: '4th Floor, Tech Park, Indiranagar, Bengaluru, 560038'
  });

  const [items, setItems] = useState([
    { id: 1, name: 'Grilled Chicken Salad', quantity: 2, price: 250, gst: 5, discountType: 'fixed', discountVal: 50 },
    { id: 2, name: 'Cold Pressed Juice', quantity: 3, price: 120, gst: 12, discountType: 'percentage', discountVal: 10 }
  ]);

  const addItem = () => setItems([...items, { id: Date.now(), name: '', quantity: 1, price: 0, gst: 0, discountType: 'none', discountVal: 0 }]);
  const removeItem = (id: number) => setItems(items.filter(i => i.id !== id));
  const updateItem = (id: number, key: string, value: any) => setItems(items.map(i => i.id === id ? { ...i, [key]: value } : i));

  const { subtotal, discount, taxable, tax, total } = useMemo(() => {
    let sub = 0, dsc = 0, txbl = 0, tx = 0, tot = 0;
    
    items.forEach(item => {
      const base = item.quantity * item.price;
      sub += base;
      
      let itemDiscount = 0;
      if (item.discountType === 'percentage') {
        itemDiscount = base * (item.discountVal / 100);
      } else if (item.discountType === 'fixed') {
        itemDiscount = item.discountVal;
      }
      dsc += itemDiscount;
      
      const discountedBase = Math.max(0, base - itemDiscount);
      txbl += discountedBase;

      const itemTax = discountedBase * (item.gst / 100);
      tx += itemTax;
      
      tot += (discountedBase + itemTax);
    });

    return { subtotal: sub, discount: dsc, taxable: txbl, tax: tx, total: tot };
  }, [items]);

  const handleSave = async () => {
    if (mutation.isPending) return;

    // Auto-save the customer to the CRM directory
    try {
      if (customer.name) {
        await createCustomer({
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          status: 'Active'
        });
        queryClient.invalidateQueries({ queryKey: ['customers'] });
      }
    } catch (err) {
      console.error("Failed to auto-save customer", err);
    }
    
    const payload = {
      issueDate: new Date().toISOString(),
      dueDate: new Date(Date.now() + 15 * 86400000).toISOString(),
      customer: {
        name: customer.name, email: customer.email, phone: customer.phone,
        address: { line1: customer.address, city: "Bengaluru", state: "Karnataka", postalCode: "560038", countryCode: "IN" }
      },
      seller: {
        name: "HealthyChef", email: "billing@healthychef.com",
        address: { line1: "1st Main", city: "Bengaluru", state: "Karnataka", postalCode: "560001", countryCode: "IN" }
      },
      delivery: { recipientEmail: customer.email },
      lineItems: items.map(i => ({
        name: i.name || "Custom Item",
        unitPriceMinor: Math.round(i.price * 100),
        quantity: typeof i.quantity === 'string' ? parseFloat(i.quantity) || 1 : i.quantity,
        discountType: i.discountType,
        discountValue: i.discountType === 'percentage' ? Math.round(i.discountVal * 100) : Math.round(i.discountVal * 100),
        gstRateBps: Math.round(i.gst * 100)
      }))
    };

    mutation.mutate(payload);
  };

  return (
    <div className="glass-panel slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2>Create New Invoice</h2>
          <p style={{ opacity: 0.7, fontSize: '0.85rem' }}>Secure asynchronous invoice pipeline mapping mathematics perfectly.</p>
        </div>
        {mutation.isSuccess && mutation.data?._id && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px', background: 'rgba(116, 180, 42, 0.15)', padding: '10px 20px', borderRadius: '12px', border: '1px solid rgba(116, 180, 42, 0.3)' }}>
            <span style={{ color: 'var(--accent)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle size={18} /> Generated!
            </span>
            <a href={`http://localhost:5000/api/v1/invoice/${mutation.data._id}/download`} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ boxShadow: 'none' }}>
              <Download size={16} /> Download PDF
            </a>
          </div>
        )}
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
        <div className="form-group">
          <label className="form-label">Customer Name</label>
          <input type="text" className="form-input" value={customer.name} onChange={e => setCustomer({...customer, name: e.target.value})} disabled={mutation.isSuccess} />
        </div>
        <div className="form-group">
          <label className="form-label">Customer Email (Delivery)</label>
          <input type="email" className="form-input" value={customer.email} onChange={e => setCustomer({...customer, email: e.target.value})} disabled={mutation.isSuccess} />
        </div>
        <div className="form-group">
          <label className="form-label">WhatsApp Number</label>
          <input type="tel" className="form-input" value={customer.phone} onChange={e => setCustomer({...customer, phone: e.target.value})} disabled={mutation.isSuccess} />
        </div>
      </div>
      
      <div className="form-group" style={{ marginTop: '10px' }}>
        <label className="form-label">Billing Address</label>
        <input type="text" className="form-input" value={customer.address} onChange={e => setCustomer({...customer, address: e.target.value})} disabled={mutation.isSuccess} />
      </div>

      <h3 style={{ marginTop: '30px', borderBottom: '1px solid var(--table-border)', paddingBottom: '10px', color: 'var(--text-main)' }}>Line Items Breakdown</h3>
      
      <table className="data-table" style={{ marginTop: '10px', marginBottom: '10px' }}>
        <thead>
          <tr>
            <th>Item Name</th>
            <th style={{ width: '80px' }}>Qty</th>
            <th style={{ width: '120px' }}>Base Price (₹)</th>
            <th style={{ width: '120px' }}>Discount Type</th>
            <th style={{ width: '100px' }}>Discount</th>
            <th style={{ width: '80px' }}>GST %</th>
            <th style={{ width: '100px' }}>Row Total</th>
            <th style={{ width: '50px' }}></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const base = item.quantity * item.price;
            const discAmt = item.discountType === 'percentage' ? base * (item.discountVal/100) : (item.discountType === 'fixed' ? item.discountVal : 0);
            const discBase = Math.max(0, base - discAmt);
            const rTotal = discBase + (discBase * (item.gst / 100));

            return (
            <tr key={item.id}>
              <td>
                <input type="text" list="menu-suggestions" className="form-input" value={item.name} 
                  onChange={e => {
                    const val = e.target.value;
                    const matched = dbItems.find((m: any) => m.name === val);
                    if (matched) {
                      setItems(prev => prev.map(i => i.id === item.id ? { ...i, name: val, price: matched.unitPriceMinor / 100, gst: matched.defaultGstRateBps ? matched.defaultGstRateBps / 100 : 0 } : i));
                    } else {
                      updateItem(item.id, 'name', val);
                    }
                  }} 
                  placeholder="Item Description" style={{ padding: '8px' }} disabled={mutation.isSuccess} 
                />
              </td>
              <td><input type="number" className="form-input" value={item.quantity} onChange={e => updateItem(item.id, 'quantity', parseFloat(e.target.value) || 0)} style={{ padding: '8px' }} disabled={mutation.isSuccess} /></td>
              <td><input type="number" className="form-input" value={item.price} onChange={e => updateItem(item.id, 'price', parseFloat(e.target.value) || 0)} style={{ padding: '8px' }} disabled={mutation.isSuccess} /></td>
              <td>
                <select className="form-input" value={item.discountType} onChange={e => updateItem(item.id, 'discountType', e.target.value)} style={{ padding: '8px' }} disabled={mutation.isSuccess}>
                  <option value="none">None</option>
                  <option value="fixed">Flat (₹)</option>
                  <option value="percentage">% Perc</option>
                </select>
              </td>
              <td><input type="number" className="form-input" value={item.discountVal} onChange={e => updateItem(item.id, 'discountVal', parseFloat(e.target.value) || 0)} disabled={item.discountType === 'none' || mutation.isSuccess} style={{ padding: '8px' }} /></td>
              <td><input type="number" className="form-input" value={item.gst} onChange={e => updateItem(item.id, 'gst', parseFloat(e.target.value) || 0)} style={{ padding: '8px' }} disabled={mutation.isSuccess} /></td>
              <td style={{ fontWeight: '600', color: 'var(--text-main)', fontSize: '15px' }}>₹{rTotal.toFixed(2)}</td>
              <td>
                {items.length > 1 && !mutation.isSuccess && (
                  <button onClick={() => removeItem(item.id)} className="btn btn-secondary" style={{ padding: '8px', color: '#ef4444' }}>
                    <Trash size={14} />
                  </button>
                )}
              </td>
            </tr>
          )})}
        </tbody>
      </table>

      <datalist id="menu-suggestions">
        {dbItems.map((m: any) => <option key={m._id || m.name} value={m.name} />)}
      </datalist>

      {!mutation.isSuccess && (
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <button className="btn btn-secondary" onClick={addItem}>
            <PlusCircle size={16} /> Add Blank Item
          </button>
        </div>
      )}

      <div className="live-calc">
        <div className="calc-row">
          <span>Gross Subtotal</span>
          <span>₹{subtotal.toFixed(2)}</span>
        </div>
        <div className="calc-row">
          <span>Total Discount Applied</span>
          <span style={{ color: '#ef4444' }}>-₹{discount.toFixed(2)}</span>
        </div>
        <div className="calc-row" style={{ borderTop: '1px dashed var(--table-border)', paddingTop: '10px', marginTop: '5px' }}>
          <span style={{ color: 'var(--text-muted)' }}>Net Taxable Amount</span>
          <span style={{ color: 'var(--text-muted)' }}>₹{taxable.toFixed(2)}</span>
        </div>
        <div className="calc-row">
          <span>Total GST Tax</span>
          <span style={{ color: '#f59e0b' }}>+₹{tax.toFixed(2)}</span>
        </div>
        <div className="calc-row total">
          <span>GRAND TOTAL</span>
          <span>₹{total.toFixed(2)}</span>
        </div>
      </div>

      <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'flex-end', gap: '15px' }}>
        <Link to="/" className="btn btn-secondary" style={{ textDecoration: 'none' }}>Back to Dashboard</Link>
        {!mutation.isSuccess && (
          <button className="btn btn-primary" onClick={handleSave} disabled={mutation.isPending}>
            {mutation.isPending ? <><Loader2 size={16} className="animate-spin" /> Submitting...</> : "Generate & Send Invoice"}
          </button>
        )}
      </div>
    </div>
  );
};

// ---------- MAIN APP LOADER (LAYOUT) ----------
function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, token, logout, isLoading } = useAuth();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  return (
    <div className="app-layout">
      <aside className="sidebar glass-panel" style={{ borderRadius: 0, borderTop: 'none', borderBottom: 'none', borderLeft: 'none' }}>
        <Link to="/" style={{ textDecoration: 'none', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '2px' }}>
          <span style={{ color: 'var(--text-main)', fontWeight: 800, fontSize: '1.8rem', letterSpacing: '-0.03em', fontFamily: 'Outfit, sans-serif' }}>Healthy</span>
          <span style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '1.8rem', position: 'relative', fontFamily: 'Outfit, sans-serif' }}>
            Chef
            <Leaf size={16} fill="var(--accent)" style={{ position: 'absolute', top: '-2px', right: '-12px', transform: 'rotate(15deg)' }} />
          </span>
        </Link>
        
        <nav className="nav-menu">
          <Link to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}>
            <LayoutDashboard size={18} /> Dashboard
          </Link>
          <Link to="/invoices/new" className={`nav-item ${location.pathname === '/invoices/new' ? 'active' : ''}`}>
            <FileText size={18} /> Invoices
          </Link>
          <Link to="/items" className={`nav-item ${location.pathname === '/items' ? 'active' : ''}`}>
            <Package size={18} /> Items
          </Link>
          <Link to="/customers" className={`nav-item ${location.pathname === '/customers' ? 'active' : ''}`}>
            <Users size={18} /> Customers
          </Link>
          <Link to="/settings" className={`nav-item ${location.pathname === '/settings' ? 'active' : ''}`}>
            <SettingsIcon size={18} /> Settings
          </Link>
        </nav>

        <div style={{ marginTop: 'auto', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Copyright © 2026 HealthyChef.<br/>All rights reserved.
        </div>
      </aside>

      <main className="main-content">
        <header className="top-bar">
          <div className="search-bar">
            <Search size={18} color="var(--text-muted)" />
            <input type="text" placeholder="Search..." />
          </div>
          <div className="user-profile">
            <button onClick={toggleTheme} className="theme-toggle" aria-label="Toggle Theme">
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            
            <div style={{ position: 'relative' }}>
              <button 
                onClick={() => { setIsNotifOpen(!isNotifOpen); setIsProfileOpen(false); }} 
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              >
                <Bell size={20} color="var(--text-main)" />
                <span style={{ position: 'absolute', top: '-2px', right: '-2px', width: '8px', height: '8px', background: '#ef4444', borderRadius: '50%' }}></span>
              </button>
              {isNotifOpen && (
                <div className="dropdown-menu" style={{ width: '300px' }}>
                  <h4 style={{ margin: '0 0 10px 0', padding: '0 5px' }}>Notifications</h4>
                  <div className="dropdown-divider"></div>
                  <div className="dropdown-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '4px' }}>
                    <strong>Invoice Paid</strong>
                    <span style={{ color: 'var(--text-muted)' }}>INV-000014 has been marked as paid.</span>
                  </div>
                  <div className="dropdown-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '4px' }}>
                    <strong>New Customer</strong>
                    <span style={{ color: 'var(--text-muted)' }}>Emily White was added successfully.</span>
                  </div>
                  <div className="dropdown-divider"></div>
                  <div className="dropdown-item" style={{ justifyContent: 'center', color: 'var(--accent)', fontWeight: 500 }} onClick={() => setIsNotifOpen(false)}>
                    Mark all as read
                  </div>
                </div>
              )}
            </div>

            <div style={{ position: 'relative' }}>
              <div className="user-info" onClick={() => { setIsProfileOpen(!isProfileOpen); setIsNotifOpen(false); }} style={{ cursor: 'pointer' }}>
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt="Avatar" className="avatar" style={{ borderRadius: '50%' }} />
                ) : (
                  <div className="avatar"></div>
                )}
                <span>Hi, {user?.name?.split(' ')[0] || 'User'}</span>
              </div>
              {isProfileOpen && (
                <div className="dropdown-menu">
                  <div className="dropdown-item" onClick={() => { navigate('/settings'); setIsProfileOpen(false); }}>
                    <SettingsIcon size={16} /> Account Settings
                  </div>
                  <div className="dropdown-item" onClick={() => setIsProfileOpen(false)}>
                    <Bell size={16} /> Preferences
                  </div>
                  <div className="dropdown-divider"></div>
                  <div className="dropdown-item" style={{ color: '#ef4444' }} onClick={() => { logout(); setIsProfileOpen(false); }}>
                    <X size={16} /> Sign Out
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {isLoading ? (
          <div style={{ display: 'flex', height: '50vh', alignItems: 'center', justifyContent: 'center' }}><Loader2 className="animate-spin" size={32} /></div>
        ) : !token ? (
          <Login />
        ) : (
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/invoices/new" element={<InvoiceBuilder />} />
            <Route path="/items" element={<ItemsPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/reports" element={<ReportsPage />} />
          </Routes>
        )}
      </main>
    </div>
  );
}

export default App;
