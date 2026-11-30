import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { useAuth } from '../auth/useAuth';
import { formatDateTime, formatPrice } from '../utils/format';

const NEXT_ACTIONS = {
  PLACED: [
    { label: 'Confirm', status: 'CONFIRMED' },
    { label: 'Cancel', status: 'CANCELLED' },
  ],
  CONFIRMED: [
    { label: 'Mark as shipped', status: 'SHIPPED' },
    { label: 'Cancel', status: 'CANCELLED' },
  ],
  SHIPPED: [{ label: 'Mark as delivered', status: 'DELIVERED' }],
};

const FILTERS = ['ALL', 'PLACED', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export default function SellerOrders() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let ignore = false;

    apiFetch('/api/seller/orders', { token })
      .then((data) => {
        if (!ignore) setItems(data);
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
  }, [token]);

  const changeStatus = async (item, status) => {
    if (
      status === 'CANCELLED' &&
      !window.confirm('Cancel this order item? The stock will be added back.')
    ) {
      return;
    }
    setError('');
    setBusyId(item.itemId);
    try {
      const updated = await apiFetch(`/api/seller/orders/${item.itemId}/status`, {
        method: 'PATCH',
        token,
        body: { status },
      });
      setItems(items.map((i) => (i.itemId === item.itemId ? updated : i)));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const visible = filter === 'ALL' ? items : items.filter((i) => i.status === filter);

  return (
    <main className="page">
      <h1>Orders for my shop</h1>

      <label className="filter">
        Show
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          {FILTERS.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </label>

      {loading && <p>Loading orders...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && visible.length === 0 && <p>No orders to show.</p>}

      {visible.map((item) => (
        <article key={item.itemId} className="order-card">
          <div className="order-head">
            <strong>Order #{item.orderId}</strong>
            <span className="shop">{formatDateTime(item.orderedAt)}</span>
            <span className={`badge status-${item.status.toLowerCase()}`}>{item.status}</span>
          </div>
          <p>
            {item.productName} x {item.quantity} ({formatPrice(item.unitPrice)} each) ={' '}
            <strong>{formatPrice(item.unitPrice * item.quantity)}</strong>
          </p>
          <p className="shop">
            Deliver to: {item.customerName}, {item.phone}
            <br />
            {item.address} - {item.pincode}
          </p>
          {NEXT_ACTIONS[item.status] && (
            <div className="row-actions">
              {NEXT_ACTIONS[item.status].map((action) => (
                <button
                  key={action.status}
                  type="button"
                  className={action.status === 'CANCELLED' ? 'link-button' : ''}
                  disabled={busyId === item.itemId}
                  onClick={() => changeStatus(item, action.status)}
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </article>
      ))}
    </main>
  );
}