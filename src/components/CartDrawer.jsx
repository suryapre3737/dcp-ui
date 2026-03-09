import { IconBag, IconX } from "./Icons";

export default function CartDrawer({
  cart,
  products,
  onClose,
  onInc,
  onDec,
  onRemove,
  addresses = [],
  selectedAddressId,
  onSelectAddress,
  onCheckout,
  checkoutLoading,
  checkoutError,
}) {
  const items = Object.entries(cart)
    .filter(([, q]) => q > 0)
    .map(([id, qty]) => ({ product: products.find((p) => p.id === +id), qty }))
    .filter((x) => x.product);

  const total = items.reduce((s, { product, qty }) => s + product.price * qty, 0);

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <div className="cart-drawer">
        <div className="cart-header">
          <div className="cart-header-title">
            Cart
            {items.length > 0 && (
              <span style={{ fontSize: "0.95rem", color: "var(--muted)", fontFamily: "DM Sans,sans-serif" }}>
                · {items.length} item{items.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>
          <button className="close-btn" onClick={onClose}>
            <IconX />
          </button>
        </div>

        <div className="cart-items">
          {items.length === 0 ? (
            <div className="cart-empty">
              <IconBag />
              <p>Your cart is empty</p>
              <p style={{ fontSize: "0.78rem" }}>Add some products to get started</p>
            </div>
          ) : (
            items.map(({ product, qty }) => (
              <div className="cart-item" key={product.id}>
                <img className="cart-item-img" src={product.image} alt={product.title} />
                <div className="cart-item-info">
                  <div className="cart-item-name">{product.title}</div>
                  <div className="cart-item-subtotal">
                    ${(product.price * qty).toFixed(2)} <span style={{ fontWeight: 400, color: "var(--muted)", fontSize: "0.75rem" }}>
                      · ${product.price.toFixed(2)} each
                    </span>
                  </div>
                  <div className="cart-item-row">
                    <div className="qty-control">
                      <button className="qty-btn" onClick={() => onDec(product.id)}>
                        −
                      </button>
                      <span className="qty-num">{qty}</span>
                      <button className="qty-btn" onClick={() => onInc(product.id)}>
                        +
                      </button>
                    </div>
                    <button className="cart-remove" onClick={() => onRemove(product.id)}>
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-footer">
            <div className="field">
              <label>Shipping address</label>
              <select
                value={selectedAddressId ?? ""}
                onChange={(e) => onSelectAddress?.(e.target.value)}
                disabled={addresses.length === 0}
              >
                <option value="" disabled>
                  {addresses.length ? "Select a shipping address" : "No saved addresses"}
                </option>
                {addresses.map((addr) => (
                  <option key={addr.id} value={addr.id}>
                    {addr.line1}, {addr.city}{addr.state ? `, ${addr.state}` : ""} {addr.postal_code} {addr.country}
                  </option>
                ))}
              </select>
            </div>

            <div className="cart-total-row">
              <span className="cart-total-label">Order Total</span>
              <span className="cart-total-amount">${total.toFixed(2)}</span>
            </div>
            {checkoutError && <div className="alert alert-error">{checkoutError}</div>}
            <button
              className="checkout-btn"
              onClick={onCheckout}
              disabled={!selectedAddressId || addresses.length === 0 || checkoutLoading}
            >
              {checkoutLoading ? "Processing…" : "Continue to Payment →"}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
