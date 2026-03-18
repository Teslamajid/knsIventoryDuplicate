import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Pagination from '../../components/Pagination';
import { userNavItems } from './userNav';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { supabase } from '../../lib/supabase';
import '../../styles/Dashboard.css';

export default function MyRequests() {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  async function fetchRequests() {
    if (!profile) return;
    const { data, error } = await supabase
      .from('requests')
      .select('*')
      .eq('requestor_id', profile.id)
      .order('created_at', { ascending: false });

    if (error) {
      showToast('Error loading requests: ' + error.message, 'error');
    } else {
      setRequests(data || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchRequests();
  }, [profile]);

  // Realtime subscription
  useEffect(() => {
    if (!profile) return;
    const channel = supabase
      .channel('my-requests-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'requests', filter: `requestor_id=eq.${profile.id}` }, () => {
        fetchRequests();
      })
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, [profile]);

  const statusClass = (status) => {
    const map = { approved: 'status-active', pending: 'status-maintenance', rejected: 'status-inactive', fulfilled: 'status-active' };
    return map[status] || '';
  };

  const priorityClass = (priority) => {
    const map = { urgent: 'priority-high', high: 'priority-high', normal: 'priority-normal' };
    return map[priority] || '';
  };

  // Pagination
  const totalPages = Math.ceil(requests.length / pageSize);
  const paginated = requests.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="container">
      <Sidebar navItems={userNavItems} />
      <main className="main-content">
        <header className="content-header">
          <h1>My Requests</h1>
          <div className="header-actions">
            <Link to="/user/submit-request" className="btn-primary">+ New Request</Link>
          </div>
        </header>

        <section className="dashboard-card">
          <div className="section-header"><h2>Request History</h2></div>
          {loading ? (
            <p>Loading requests...</p>
          ) : requests.length === 0 ? (
            <p>No requests found. Submit your first request using the button above.</p>
          ) : (
            <>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Item</th><th>Category</th><th>Qty</th><th>Type</th><th>Priority</th><th>Status</th><th>Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((r) => (
                      <tr key={r.id}>
                        <td>{r.item_name}</td>
                        <td>{r.category}</td>
                        <td>{r.quantity}</td>
                        <td>{r.request_type}</td>
                        <td><span className={`priority-badge ${priorityClass(r.priority)}`}>{r.priority}</span></td>
                        <td><span className={`status-badge ${statusClass(r.status)}`}>{r.status}</span></td>
                        <td>{new Date(r.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} pageSize={pageSize} onPageSizeChange={(s) => { setPageSize(s); setPage(1); }} />
            </>
          )}
        </section>
      </main>
    </div>
  );
}
