import { IconCart } from "./Icons";

export default function Topbar({
  cartTotal = 0,
  onViewOrders,
  onViewCart,
  onLogout,
  onBack,
  activePage = "",
  showCart = true,
  showLogout = true,
}) {
  const isOrdersActive = activePage === "orders";

  return (
    <nav className="topbar">
      <div className="brand">
        <div className="brand-dot" />
        <span className="brand-name">Nexus</span>
      </div>
      <div className="topbar-right">
        <button
          className={`btn btn-light${isOrdersActive ? " active" : ""}`}
          onClick={onViewOrders}
        >
          Orders
        </button>
        {showCart && (
          <button className="cart-btn" onClick={onViewCart}>
            <IconCart /> Cart {cartTotal > 0 && <span className="cart-count">{cartTotal}</span>}
          </button>
        )}
        {onBack ? (
          <button className="btn btn-light" onClick={onBack}>
            ← Back
          </button>
        ) : (
          showLogout && (
            <button className="btn-logout" onClick={onLogout}>
              Sign Out
            </button>
          )
        )}
      </div>
    </nav>
  );
}
