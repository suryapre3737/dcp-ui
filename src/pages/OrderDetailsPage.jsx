import { useEffect, useState } from "react";
import Topbar from "../components/Topbar";
import { apiCancelOrder, apiGetOrders } from "../api";

export default function OrderDetailsPage({ user, onBack }) {
  const [loading, setLoading] = useState(Boolean(user?.id));
  const [error, setError] = useState(user?.id ? "" : "No user available");
  const [orders, setOrders] = useState([]);
  const [menuOpen, setMenuOpen] = useState(null);
  const [cancellingOrderId, setCancellingOrderId] = useState(null);

  useEffect(() => {
    if (menuOpen == null) return;
    const onClickOutside = (event) => {
      const el = event.target;
      if (!el.closest || !el.closest(".order-actions")) {
        setMenuOpen(null);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [menuOpen]);

  useEffect(() => {
    if (!user?.id) return;

    setLoading(true);
    setError("");

    apiGetOrders(user.id)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch orders");
        return res.json();
      })
      .then((data) => {
        setOrders(Array.isArray(data) ? data : []);
      })
      .catch(() => setError("Could not load orders. Try again."))
      .finally(() => setLoading(false));
  }, [user]);

  const cancelOrder = async (orderId) => {
    const confirm = window.confirm("Cancel this order?");
    if (!confirm) {
      setMenuOpen(null);
      return;
    }

    setCancellingOrderId(orderId);
    setError("");
    try {
      const res = await apiCancelOrder(orderId);
      if (!res.ok) throw new Error("Cancel failed");
      const data = await res.json().catch(() => null);
      if (!data?.id) throw new Error("Invalid response");
      setOrders((prev) => prev.map((o) => (o.id === data.id ? data : o)));
      setMenuOpen(null);
    } catch {
      setError("Failed to cancel order. Try again.");
    } finally {
      setCancellingOrderId(null);
    }
  };

  return (
    <div className="welcome-shell">
      <Topbar
        cartTotal={0}
        onViewOrders={() => {}}
        onViewCart={() => {}}
        onBack={onBack}
        activePage="orders"
        showCart={false}
        showLogout={false}
      />

      <div className="page-content">
        <div className="welcome-header">
          <div className="welcome-greeting">Your Orders</div>
          <div className="welcome-sub">Review your order history and details.</div>
        </div>

        {loading && <div className="alert">Loading orders…</div>}
        {error && <div className="alert alert-error">{error}</div>}
        {!loading && !error && orders.length === 0 && (
          <div className="alert">No orders found.</div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="orders-grid">
            {orders.map((order) => (
              <div className="order-card" key={order.id}>
                <div className="order-header">
                  <div>
                    <div className="order-title">Order #{order.id}</div>
                    <div className="order-status">
                      <span className={`status-pill status-${order.orderStatus?.toLowerCase()}`}>
                        {order.orderStatus}
                      </span>
                    </div>
                  </div>
                  <div className="order-header-right">
                    <div className="order-actions">
                      <button
                        className="icon-btn"
                        onClick={() => setMenuOpen((prev) => (prev === order.id ? null : order.id))}
                        aria-label="Order actions"
                      >
                        ⋮
                      </button>
                      {menuOpen === order.id && (
                        <div className="menu">
                          <button
                            className="menu-item"
                            onClick={() => cancelOrder(order.id)}
                            disabled={order.orderStatus === "CANCELLED" || cancellingOrderId === order.id}
                          >
                            {cancellingOrderId === order.id ? "Cancelling…" : "Cancel order"}
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="order-total">Total: ${order.totalAmount}</div>
                  </div>
                </div>
                <div className="order-meta">
                  <div>
                    <strong>Placed:</strong> {new Date(order.insertTimestamp).toLocaleString()}
                  </div>
                  <div>
                    <strong>Updated:</strong> {new Date(order.updateTimestamp).toLocaleString()}
                  </div>
                </div>

                <div className="order-section">
                  <div className="section-title">Shipping Address</div>
                  <div className="address-compact">
                    <div>
                      <strong>Address:</strong> {order.customerOrderAddressInfo?.line1}
                      {order.customerOrderAddressInfo?.line2 ? `, ${order.customerOrderAddressInfo?.line2}` : ""}
                    </div>
                    <div>
                      <strong>City:</strong> {order.customerOrderAddressInfo?.city}, {order.customerOrderAddressInfo?.state}
                    </div>
                    <div>
                      <strong>Postal:</strong> {order.customerOrderAddressInfo?.postal_code}
                    </div>
                    <div>
                      <strong>Country:</strong> {order.customerOrderAddressInfo?.country}
                    </div>
                  </div>
                </div>

                <div className="order-section">
                  <div className="section-title">Items</div>
                  <div className="items-grid">
                    {order.customerOrderDetailsList?.map((item) => (
                      <div className="item-row" key={item.id}>
                        <div>
                          <strong>Product</strong>
                          <div>{item.productId}</div>
                        </div>
                        <div>
                          <strong>Qty</strong>
                          <div>{item.orderQuantity}</div>
                        </div>
                        <div>
                          <strong>Price</strong>
                          <div>${item.price}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
