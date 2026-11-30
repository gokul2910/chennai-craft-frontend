    import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../auth/useAuth';
import { formatDateTime, formatPrice } from '../utils/format';

export default function MyOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    apiFetch('/api/orders/my', { token })
      .then((data) => {
        if (!ignore) setOrders(data);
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

  return (
    <main className="page">
      <h1>My orders</h1>
      <p className="hint">
        Each seller updates the status of their own items. Refresh the page to see the latest status.
      </p>

      {loading && <p>Loading orders...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && orders.length === 0 && (
        <>
          <p>You have not placed any orders yet.</p>
          <Link to="/">Browse products</Link>
        </>
      )}

      {orders.map((order) => (
        <article key={order.id} className="order-card">
          <div className="order-head">
            <strong>Order #{order.id}</strong>
            <span className="shop">{formatDateTime(order.createdAt)}</span>
            <strong>{formatPrice(order.total)}</strong>
          </div>

          {order.items.map((item) => (
            <div key={item.id} className="summary-line">
              <span>
                <Link to={`/products/${item.productId}`}>{item.productName}</Link> x {item.quantity}
                <span className="shop"> ({item.shopName})</span>
              </span>
              <span className="item-right">
                {formatPrice(item.unitPrice * item.quantity)}
                <span className={`badge status-${item.status.toLowerCase()}`}>{item.status}</span>
              </span>
            </div>
          ))}

          <p className="shop">
            Delivery: {order.address} - {order.pincode}, {order.phone}
          </p>
        </article>
      ))}
    </main>
  );
}