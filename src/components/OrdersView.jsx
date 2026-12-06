import { useState } from 'react';
import { ArrowLeft, ShoppingBag, Truck, Check, Search } from './Icons';

const ORDER_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' }
];

const PROGRESS_STEPS = ['pending', 'processing', 'shipped', 'delivered'];

export function OrdersView({
  orders,
  isLoading,
  isApiConnected,
  isLocalHost,
  onRefreshOrders,
  onUpdateStatus,
  onBackToShop
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const filteredOrders = orders.filter((order) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      String(order.order_number || order.id).toLowerCase().includes(q) ||
      (order.customer_name || '').toLowerCase().includes(q) ||
      (order.customer_email || '').toLowerCase().includes(q) ||
      (order.status || '').toLowerCase().includes(q)
    );
  });

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      await onUpdateStatus(orderId, newStatus);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="orders-view-container">
      <div className="favorites-header">
        <div className="favorites-header-left">
          <button type="button" className="back-to-shop-link" onClick={onBackToShop}>
            <ArrowLeft size={16} />
            <span>Back to Collection</span>
          </button>
          <h1 className="favorites-title">
            Orders &amp; Status
            <span className="favorites-count-pill">{orders.length}</span>
          </h1>
          <p className="favorites-subtitle">
            {isLocalHost
              ? 'View customer orders and update their fulfillment status in real time.'
              : 'Track your order progress and live fulfillment updates.'}
          </p>
        </div>

        <div className="orders-header-controls">
          <div className="orders-search-box">
            <Search size={15} className="orders-search-icon" />
            <input
              type="text"
              placeholder="Search order ID, name, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="orders-refresh-btn"
            onClick={onRefreshOrders}
            disabled={isLoading}
          >
            <span className={isLoading ? 'spinning-inline' : ''}>↻</span>
            <span>{isLoading ? 'Syncing...' : 'Refresh Status'}</span>
          </button>
        </div>
      </div>

      {!isApiConnected && (
        <div className="orders-demo-banner">
          <span>
            Showing locally saved orders (Demo Mode). Connect your Laravel API to sync live database statuses.
          </span>
        </div>
      )}

      {filteredOrders.length === 0 ? (
        <div className="empty-favorites-wrapper">
          <div className="empty-cart-card">
            <div className="empty-cart-icon-wrapper">
              <ShoppingBag size={34} />
            </div>
            <h2>{orders.length === 0 ? 'No orders placed yet' : 'No matching orders'}</h2>
            <p className="empty-cart-desc">
              {orders.length === 0
                ? 'Once you place an order at checkout, you can track its live status here.'
                : `No orders match "${searchTerm}".`}
            </p>
            <button type="button" className="primary-action-btn" onClick={onBackToShop}>
              <span>Explore Collection</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="orders-list">
          {filteredOrders.map((order) => {
            const status = (order.status || 'pending').toLowerCase();
            const stepIdx = PROGRESS_STEPS.indexOf(status);
            const orderNum = order.order_number || `ORD-${String(order.id).padStart(4, '0')}`;
            const formattedDate = order.created_at
              ? new Date(order.created_at).toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })
              : order.orderDate || 'Just now';

            return (
              <div key={order.id || orderNum} className="order-status-card">
                {/* Top Row */}
                <div className="order-card-top">
                  <div className="order-id-group">
                    <span className="order-id-badge">{orderNum}</span>
                    <span className="order-date-text">{formattedDate}</span>
                  </div>

                  <div className="order-status-right">
                    <span className={`order-status-pill status-${status}`}>
                      <span className="status-dot" />
                      <span className="status-text">{status}</span>
                    </span>

                    {isLocalHost && (
                      <div className="order-admin-status-control">
                        <label htmlFor={`status-select-${order.id}`} className="sr-only">
                          Change order status
                        </label>
                        <select
                          id={`status-select-${order.id}`}
                          value={status}
                          disabled={updatingId === order.id}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className="order-status-select"
                        >
                          {ORDER_STATUSES.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              Set: {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress Stepper (unless cancelled) */}
                {status === 'cancelled' ? (
                  <div className="order-cancelled-bar">
                    Order was cancelled. Any reserved inventory has been restored.
                  </div>
                ) : (
                  <div className="order-progress-track">
                    {PROGRESS_STEPS.map((step, idx) => {
                      const isDone = stepIdx >= idx;
                      const isCurrent = stepIdx === idx;
                      return (
                        <div
                          key={step}
                          className={`progress-step ${isDone ? 'done' : ''} ${isCurrent ? 'current' : ''}`}
                        >
                          <div className="step-node">
                            {isDone ? <Check size={12} /> : <span>{idx + 1}</span>}
                          </div>
                          <span className="step-label">{step}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Customer & Items Grid */}
                <div className="order-card-body">
                  <div className="order-customer-col">
                    <h5>Customer &amp; Delivery</h5>
                    <p className="order-customer-name">{order.customer_name}</p>
                    <p className="order-customer-meta">{order.customer_email}</p>
                    {order.customer_phone && (
                      <p className="order-customer-meta">{order.customer_phone}</p>
                    )}
                    <p className="order-customer-address">
                      <Truck size={14} />
                      <span>{order.shipping_address}</span>
                    </p>
                    {order.notes && <p className="order-notes-text">{order.notes}</p>}
                  </div>

                  <div className="order-items-col">
                    <h5>Items</h5>
                    <div className="order-items-mini-list">
                      {(order.items || []).map((item, idx) => (
                        <div key={item.id || idx} className="order-item-line">
                          <span className="order-item-name">
                            {item.product_name || item.product?.name} × {item.quantity}
                          </span>
                          <span className="order-item-sub">
                            ${Number(item.subtotal ?? (item.unit_price || item.product?.price || 0) * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="order-total-row">
                      <span>Order Total</span>
                      <strong>${Number(order.total_amount || 0).toFixed(2)}</strong>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
