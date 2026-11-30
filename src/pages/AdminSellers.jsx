import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { useAuth } from '../auth/useAuth';

const TABS = ['PENDING', 'APPROVED', 'REJECTED'];

export default function AdminSellers() {
  const { token } = useAuth();
  const [status, setStatus] = useState('PENDING');
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let ignore = false;

    apiFetch(`/api/admin/sellers?status=${status}`, { token })
      .then((data) => {
        if (!ignore) {
          setApplications(data);
          setError('');
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [status, token]);

  const handleTab = (next) => {
    if (next !== status) {
      setLoading(true);
      setStatus(next);
    }
  };

  const decide = async (application, action) => {
    if (action === 'reject' && !window.confirm(`Reject ${application.shopName}?`)) {
      return;
    }
    setError('');
    setBusyId(application.id);
    try {
      await apiFetch(`/api/admin/sellers/${application.id}/${action}`, {
        method: 'POST',
        token,
      });
      setApplications(applications.filter((a) => a.id !== application.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="page">
      <h1>Seller applications</h1>

      <div className="tabs">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            className={tab === status ? 'tab active' : 'tab'}
            onClick={() => handleTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && applications.length === 0 && <p>No {status.toLowerCase()} applications.</p>}

      {!loading &&
        applications.map((application) => (
          <article key={application.id} className="order-card">
            <div className="order-head">
              <strong>{application.shopName}</strong>
              <span className="shop">
                {application.area}, {application.pincode}
              </span>
            </div>
            <p className="shop">
              Phone: {application.phone}
              <br />
              Applicant: {application.userName} ({application.userEmail})
            </p>
            {application.status === 'PENDING' && (
              <div className="row-actions">
                <button
                  type="button"
                  disabled={busyId === application.id}
                  onClick={() => decide(application, 'approve')}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="link-button"
                  disabled={busyId === application.id}
                  onClick={() => decide(application, 'reject')}
                >
                  Reject
                </button>
              </div>
            )}
          </article>
        ))}
    </main>
  );
}