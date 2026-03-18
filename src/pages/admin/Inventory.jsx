import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Pagination from '../../components/Pagination';
import ConfirmDialog from '../../components/ConfirmDialog';
import InputDialog from '../../components/InputDialog';
import { adminNavItems } from './adminNav';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';
import { validateRequired, validateQuantity } from '../../utils/validation';
import '../../styles/Dashboard.css';

export default function Inventory() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', category: '', department: '', quantity: 1, condition: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [inputOpen, setInputOpen] = useState(false);
  const [inputType, setInputType] = useState('');

  useEffect(() => { fetchAll(); }, []);

  useEffect(() => {
    const channel = supabase
      .channel('inventory-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'inventory_items' }, () => { fetchAll(); })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  async function fetchAll() {
    setLoading(true);
    try {
      const [itemsRes, catRes, deptRes] = await Promise.all([
        supabase.from('inventory_items').select('*').order('created_at', { ascending: false }),
        supabase.from('categories').select('name').order('name'),
        supabase.from('departments').select('name').order('name'),
      ]);
      setItems(itemsRes.data || []);
      setCategories((catRes.data || []).map((c) => c.name));
      setDepartments((deptRes.data || []).map((d) => d.name));
    } catch {
      setError('Failed to load inventory data.');
    }
    setLoading(false);
  }

  const filtered = items.filter((item) => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchDept = !deptFilter || item.department === deptFilter;
    const matchCat = !catFilter || item.category === catFilter;
    return matchSearch && matchDept && matchCat;
  });

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => { setPage(1); }, [search, deptFilter, catFilter, pageSize]);

  function openModal(item = null) {
    if (item) {
      setForm({ name: item.name, category: item.category, department: item.department, quantity: item.quantity, condition: item.condition });
      setEditId(item.id);
    } else {
      setForm({ name: '', category: '', department: '', quantity: 1, condition: '' });
      setEditId(null);
    }
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const err = validateRequired(form.name, 'Item name') || validateRequired(form.category, 'Category') ||
      validateRequired(form.department, 'Department') || validateRequired(form.condition, 'Condition') || validateQuantity(form.quantity);
    if (err) { showToast(err, 'error'); return; }
    try {
      if (editId !== null) {
        const { error } = await supabase.from('inventory_items').update({ ...form }).eq('id', editId);
        if (error) throw error;
        showToast(`Item "${form.name}" updated successfully!`, 'success');
      } else {
        const { error } = await supabase.from('inventory_items').insert([{ ...form }]);
        if (error) throw error;
        showToast(`Item "${form.name}" added successfully!`, 'success');
      }
      setShowModal(false);
      fetchAll();
    } catch (err) {
      showToast('Error saving item: ' + err.message, 'error');
    }
  }

  function requestDelete(id, name) { setConfirmTarget({ id, name }); setConfirmOpen(true); }

  async function confirmDelete() {
    if (!confirmTarget) return;
    const { error } = await supabase.from('inventory_items').delete().eq('id', confirmTarget.id);
    if (error) { showToast('Error deleting: ' + error.message, 'error'); }
    else { setItems(items.filter((item) => item.id !== confirmTarget.id)); showToast(`Item "${confirmTarget.name}" deleted.`, 'success'); }
    setConfirmOpen(false); setConfirmTarget(null);
  }

  function handleCategoryChange(value) {
    if (value === '-add-new-') { setInputType('category'); setInputOpen(true); }
    else setForm({ ...form, category: value });
  }

  function handleDepartmentChange(value) {
    if (value === '-add-new-') { setInputType('department'); setInputOpen(true); }
    else setForm({ ...form, department: value });
  }

  async function handleInputSubmit(value) {
    if (inputType === 'category') {
      await supabase.from('categories').insert([{ name: value }]);
      setCategories([...categories, value]);
      setForm({ ...form, category: value });
      showToast(`Category "${value}" added.`, 'success');
    } else {
      await supabase.from('departments').insert([{ name: value }]);
      setDepartments([...departments, value]);
      setForm({ ...form, department: value });
      showToast(`Department "${value}" added.`, 'success');
    }
    setInputOpen(false);
  }

  return (
    <div className="container">
      <Sidebar navItems={adminNavItems} />
      <main className="main-content">
        <header className="content-header">
          <h1>Inventories</h1>
          <p>Manage and track your inventory items.</p>
        </header>
        {error && <div className="error-alert">{error}</div>}
        {loading ? (
          <div className="page-loading"><div className="loading-spinner"></div><p className="loading-text">Loading inventory...</p></div>
        ) : (
          <>
            <div className="search-filter-bar">
              <div className="search-container">
                <input type="text" placeholder="Search for Inventory Items" value={search} onChange={(e) => setSearch(e.target.value)} />
                <button className="search-btn">Search</button>
              </div>
              <select className="filter-btn" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
                <option value="">All Departments</option>
                {departments.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <select className="filter-btn" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="inventory-table-container">
              <div className="table-header">
                <h2>Inventory List</h2>
                <button className="add-btn" onClick={() => openModal()}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="white"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" /></svg>
                  Add Item
                </button>
              </div>
              {filtered.length === 0 ? (
                <div className="no-results-message">No items found matching your filters.</div>
              ) : (
                <>
                  <table className="inventory-table">
                    <thead><tr><th>Item</th><th>Category</th><th>Department</th><th>Quantity</th><th>Condition</th><th>Actions</th></tr></thead>
                    <tbody>
                      {paged.map((item) => (
                        <tr key={item.id}>
                          <td className="item-name-cell">{item.name}</td>
                          <td>{item.category}</td>
                          <td>{item.department}</td>
                          <td>{item.quantity}</td>
                          <td><Link to="/admin/condition" className="condition-link">View Condition</Link></td>
                          <td>
                            <div className="action-icons">
                              <svg className="action-icon edit" viewBox="0 0 24 24" onClick={() => openModal(item)}><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" /></svg>
                              <svg className="action-icon delete" viewBox="0 0 24 24" onClick={() => requestDelete(item.id, item.name)}><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" /></svg>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} totalItems={filtered.length} pageSize={pageSize} onPageSizeChange={setPageSize} />
                </>
              )}
            </div>
          </>
        )}
      </main>

      {showModal && (
        <div className="modal" style={{ display: 'block' }}>
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editId !== null ? 'Edit Inventory Item' : 'Add New Inventory Item'}</h2>
              <span className="close-modal" onClick={() => setShowModal(false)}>&times;</span>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Item Name</label><input type="text" required placeholder="Enter item name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className="form-row">
                <div className="form-group"><label>Category</label><select required value={form.category} onChange={(e) => handleCategoryChange(e.target.value)}><option value="">-select-</option>{categories.map((c) => <option key={c} value={c}>{c}</option>)}<option value="-add-new-">-add new-</option></select></div>
                <div className="form-group"><label>Department</label><select required value={form.department} onChange={(e) => handleDepartmentChange(e.target.value)}><option value="">-select-</option>{departments.map((d) => <option key={d} value={d}>{d}</option>)}<option value="-add-new-">-add new-</option></select></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Quantity</label><input type="number" required min="1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value) || 1 })} /></div>
                <div className="form-group"><label>Condition</label><select required value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}><option value="">-select-</option><option value="Excellent">Excellent</option><option value="Good">Good</option><option value="Fair">Fair</option><option value="Poor">Poor</option></select></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">{editId !== null ? 'Save Changes' : 'Add Item'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog open={confirmOpen} title="Delete Item" message={`Are you sure you want to delete "${confirmTarget?.name}"? This action cannot be undone.`} confirmText="Delete" onConfirm={confirmDelete} onCancel={() => { setConfirmOpen(false); setConfirmTarget(null); }} />
      <InputDialog open={inputOpen} title={inputType === 'category' ? 'Add New Category' : 'Add New Department'} placeholder={inputType === 'category' ? 'Enter category name' : 'Enter department name'} onSubmit={handleInputSubmit} onCancel={() => setInputOpen(false)} />
    </div>
  );
}
