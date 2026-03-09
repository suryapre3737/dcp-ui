import { useEffect, useState } from "react";
import Collapsible from "../components/Collapsible";
import Topbar from "../components/Topbar";
import { IconBag, IconMail, IconPkg, IconUser } from "../components/Icons";
import CartDrawer from "../components/CartDrawer";
import ProductCard from "../components/ProductCard";
import { apiAddAddress, apiCreateOrder, apiDeleteAddress, apiUpdateAddress } from "../api";

export default function WelcomePage({ user, token, onLogout, onViewOrders }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCats] = useState([]);
  const [category, setCategory] = useState("all");
  const [sortBy, setSort] = useState("default");
  const [cart, setCart] = useState({});
  const [cartOpen, setCartOpen] = useState(false);

  const [addresses, setAddresses] = useState(user.userAddressInfoList ?? []);
  const [defaultAddressId, setDefaultAddressId] = useState(addresses[0]?.id ?? null);
  const [editingAddress, setEditingAddress] = useState(null);
  const [addressFormVisible, setAddressFormVisible] = useState(false);
  const [addressForm, setAddressForm] = useState({
    addressType: "HOME",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "",
  });
  const [addressLoading, setAddressLoading] = useState(false);
  const [addressError, setAddressError] = useState("");

  const [orderLoading, setOrderLoading] = useState(false);
  const [orderError, setOrderError] = useState("");

  useEffect(() => {
    fetch("https://fakestoreapi.com/products")
      .then((r) => r.json())
      .then((data) => {
        setProducts(data);
        setCats([...new Set(data.map((p) => p.category))]);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const cartTotal = Object.values(cart).reduce((s, q) => s + q, 0);

  const addToCart = (p) => setCart((c) => ({ ...c, [p.id]: (c[p.id] || 0) + 1 }));
  const incQty = (id) => setCart((c) => ({ ...c, [id]: c[id] + 1 }));
  const decQty = (id) =>
    setCart((c) => {
      const n = { ...c };
      n[id] = Math.max(0, n[id] - 1);
      if (!n[id]) delete n[id];
      return n;
    });
  const removeItem = (id) => setCart((c) => {
    const n = { ...c };
    delete n[id];
    return n;
  });

  const startNewAddress = () => {
    setEditingAddress(null);
    setAddressFormVisible(true);
    setAddressForm({
      addressType: "HOME",
      line1: "",
      line2: "",
      city: "",
      state: "",
      postal_code: "",
      country: "",
    });
  };

  const startEditAddress = (address) => {
    setEditingAddress(address);
    setAddressFormVisible(true);
    setAddressForm({
      id: address.id,
      addressType: address.addressType || "HOME",
      line1: address.line1 || "",
      line2: address.line2 || "",
      city: address.city || "",
      state: address.state || "",
      postal_code: address.postal_code || "",
      country: address.country || "",
    });
  };

  const cancelAddressEdit = () => {
    setEditingAddress(null);
    setAddressFormVisible(false);
    setAddressError("");
    setAddressForm({
      addressType: "HOME",
      line1: "",
      line2: "",
      city: "",
      state: "",
      postal_code: "",
      country: "",
    });
  };

  const saveAddress = async () => {
    const trimmed = {
      ...addressForm,
      line1: addressForm.line1.trim(),
      city: addressForm.city.trim(),
      state: addressForm.state.trim(),
      country: addressForm.country.trim(),
    };

    if (!trimmed.line1 || !trimmed.city || !trimmed.state || !trimmed.country) {
      setAddressError("Please fill in required address fields.");
      return;
    }

    setAddressLoading(true);
    setAddressError("");

    if (editingAddress?.id) {
      try {
        const res = await apiUpdateAddress(
          {
            username: user.email,
            addressId: editingAddress.id,
            ...trimmed,
          },
          token,
        );

        if (!res.ok) throw new Error("Update failed");

        setAddresses((prev) =>
          prev.map((a) => (a.id === editingAddress.id ? { ...a, ...trimmed } : a)),
        );
        cancelAddressEdit();
      } catch {
        setAddressError("Failed to update address. Try again.");
      } finally {
        setAddressLoading(false);
      }
      return;
    }

    try {
      const res = await apiAddAddress({ username: user.email, ...trimmed }, token);
      if (!res.ok) throw new Error("Add failed");
      const data = await res.json().catch(() => null);
      const list = data?.data?.userAddressInfoList;
      if (Array.isArray(list)) {
        setAddresses(list);
        setDefaultAddressId((prev) => prev || list[0]?.id);
      } else {
        const newId = Date.now();
        setAddresses((prev) => [...prev, { ...trimmed, id: newId }]);
        setDefaultAddressId((prev) => prev || newId);
      }
      cancelAddressEdit();
    } catch {
      setAddressError("Failed to add address. Try again.");
    } finally {
      setAddressLoading(false);
    }
  };

  const deleteAddress = async (id) => {
    setAddressLoading(true);
    setAddressError("");
    try {
      const res = await apiDeleteAddress(user.email, id, token);
      if (!res.ok) throw new Error("Delete failed");
      setAddresses((prev) => {
        const next = prev.filter((a) => a.id !== id);
        if (defaultAddressId === id) {
          setDefaultAddressId(next[0]?.id ?? null);
        }
        return next;
      });
    } catch {
      setAddressError("Failed to delete address. Try again.");
    } finally {
      setAddressLoading(false);
    }
  };

  const markDefaultAddress = (id) => {
    setDefaultAddressId(id);
    setOrderError("");
  };

  const handleCheckout = async () => {
    if (!defaultAddressId) return;
    const shippingAddress = addresses.find((a) => a.id === defaultAddressId);
    if (!shippingAddress) return;

    const orderItems = Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => ({ productId: Number(id), quantity: qty }));

    if (!orderItems.length) return;

    setOrderLoading(true);
    setOrderError("");

    try {
      const res = await apiCreateOrder({
        OrderItems: orderItems,
        userId: String(user.id ?? ""),
        paymentMethod: "CASH",
        shippingAddress,
      });

      if (!res.ok) throw new Error("Order creation failed");

      // Open Razorpay demo and navigate to orders page when it closes.
      const win = window.open("https://razorpay.com/emidemo/", "_blank", "width=1024,height=768");
      if (win) {
        const interval = setInterval(() => {
          if (win.closed) {
            clearInterval(interval);
            onViewOrders();
          }
        }, 500);
      } else {
        onViewOrders();
      }
    } catch {
      setOrderError("Failed to create order. Please try again.");
    } finally {
      setOrderLoading(false);
    }
  };

  const filtered = products
    .filter((p) => category === "all" || p.category === category)
    .sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "rating") return (b.rating?.rate || 0) - (a.rating?.rate || 0);
      if (sortBy === "name") return a.title.localeCompare(b.title);
      return 0;
    });

  return (
    <div className="welcome-shell">
      <Topbar
        cartTotal={cartTotal}
        onViewOrders={onViewOrders}
        onViewCart={() => setCartOpen(true)}
        onLogout={onLogout}
        activePage="welcome"
      />

      <div className="page-content">
        {/* GREETING */}
        <div className="welcome-header">
          <div className="welcome-greeting">
            Good day, <span>{user.name?.split(" ")[0] || "there"}</span>.
          </div>
          <div className="welcome-sub">Welcome back — manage your account and shop below.</div>
        </div>

        {/* ── SECTION 1: MANAGE ACCOUNT ── */}
        <Collapsible icon={<IconUser />} label="Manage Account" sublabel="Your profile information" defaultOpen={false}>
          <div className="user-info-grid">
            <div className="info-tile">
              <div className="info-tile-label">User ID</div>
              <div className="info-tile-value mono">#{user.id}</div>
            </div>
            <div className="info-tile">
              <div className="info-tile-label">Role</div>
              <div className="info-tile-value">
                <span className="role-pill">
                  <span className="role-dot" />{user.roles}
                </span>
              </div>
            </div>
            <div className="info-tile">
              <div className="info-tile-label">
                <IconUser />&nbsp;Full Name
              </div>
              <div className="info-tile-value">{user.name}</div>
            </div>
            <div className="info-tile">
              <div className="info-tile-label">
                <IconMail />&nbsp;Email Address
              </div>
              <div className="info-tile-value">{user.email}</div>
            </div>
          </div>

          <div className="address-section">
            <div className="address-section-header">
              <div className="address-section-title">Saved Addresses</div>
              <button className="btn btn-outline btn-small" onClick={startNewAddress} disabled={addressLoading}>
                Add Address
              </button>
            </div>

            {addressError && <div className="alert alert-error">{addressError}</div>}

            {addressFormVisible && (
              <div className="address-form">
                <div className="field">
                  <label>Address Type</label>
                  <select
                    value={addressForm.addressType}
                    onChange={(e) => setAddressForm((p) => ({ ...p, addressType: e.target.value }))}
                  >
                    <option value="HOME">Home</option>
                    <option value="WORK">Work</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div className="field">
                  <label>Line 1</label>
                  <input
                    value={addressForm.line1}
                    onChange={(e) => setAddressForm((p) => ({ ...p, line1: e.target.value }))}
                  />
                </div>

                <div className="field">
                  <label>Line 2</label>
                  <input
                    value={addressForm.line2}
                    onChange={(e) => setAddressForm((p) => ({ ...p, line2: e.target.value }))}
                  />
                </div>

                <div className="field">
                  <label>City</label>
                  <input
                    value={addressForm.city}
                    onChange={(e) => setAddressForm((p) => ({ ...p, city: e.target.value }))}
                  />
                </div>

                <div className="field">
                  <label>State</label>
                  <input
                    value={addressForm.state}
                    onChange={(e) => setAddressForm((p) => ({ ...p, state: e.target.value }))}
                  />
                </div>

                <div className="field">
                  <label>Postal Code</label>
                  <input
                    value={addressForm.postal_code}
                    onChange={(e) => setAddressForm((p) => ({ ...p, postal_code: e.target.value }))}
                  />
                </div>

                <div className="field">
                  <label>Country</label>
                  <input
                    value={addressForm.country}
                    onChange={(e) => setAddressForm((p) => ({ ...p, country: e.target.value }))}
                  />
                </div>

                <div className="address-form-actions">
                  <button className="btn btn-primary" onClick={saveAddress} disabled={addressLoading}>
                    {addressLoading ? "Saving…" : editingAddress ? "Update Address" : "Save Address"}
                  </button>
                  <button className="btn btn-outline" onClick={cancelAddressEdit} disabled={addressLoading}>
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {addresses.length === 0 ? (
              <div className="info-tile" style={{ gridColumn: "1 / -1" }}>
                <div className="info-tile-label">No saved addresses</div>
                <div className="info-tile-value">Click “Add Address” to store a delivery address.</div>
              </div>
            ) : (
              <div className="address-list">
                {addresses.map((a) => (
                  <div
                    key={a.id}
                    className={`address-card${defaultAddressId === a.id ? " address-card--default" : ""}`}
                  >
                    <div className="address-card-header">
                      <div className="address-card-title">{a.addressType}</div>
                      {defaultAddressId === a.id && <span className="address-default-pill">Default</span>}
                    </div>
                    <div className="address-lines">
                      <div>{a.line1}</div>
                      {a.line2 && <div>{a.line2}</div>}
                      <div>
                        {a.city}, {a.state} {a.postal_code}
                      </div>
                      <div>{a.country}</div>
                    </div>
                    <div className="address-actions">
                      <button className="btn btn-outline" onClick={() => startEditAddress(a)} disabled={addressLoading}>
                        Edit
                      </button>
                      <button className="btn btn-outline" onClick={() => deleteAddress(a.id)} disabled={addressLoading}>
                        Delete
                      </button>
                      {defaultAddressId !== a.id && (
                        <button className="btn btn-outline" onClick={() => markDefaultAddress(a.id)} disabled={addressLoading}>
                          Set Default
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Collapsible>

        {/* ── SECTION 2: PRODUCTS ── */}
        <Collapsible
          icon={<IconPkg />}
          label="Browse Products"
          sublabel={loading ? "Loading products…" : `${filtered.length} product${filtered.length !== 1 ? "s" : ""} found`}
          defaultOpen={true}
        >
          {/* Controls */}
          <div className="products-controls">
            <select className="filter-select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c.charAt(0).toUpperCase() + c.slice(1)}
                </option>
              ))}
            </select>
            <div className="sort-group">
              <span className="sort-label">Sort by:</span>
              {[
                { id: "default", label: "Default" },
                { id: "price-asc", label: "Price ↑" },
                { id: "price-desc", label: "Price ↓" },
                { id: "rating", label: "Top Rated" },
                { id: "name", label: "A–Z" },
              ].map((s) => (
                <button
                  key={s.id}
                  className={`sort-btn${sortBy === s.id ? " active" : ""}`}
                  onClick={() => setSort(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="skeleton-grid">
              {Array(8)
                .fill(0)
                .map((_, i) => (
                  <div className="skeleton-card" key={i}>
                    <div className="skeleton-img" />
                    <div className="skeleton-body">
                      <div className="skeleton-line s" />
                      <div className="skeleton-line m" />
                      <div className="skeleton-line l" />
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="products-grid">
              {filtered.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  qty={cart[p.id] || 0}
                  onAdd={addToCart}
                  onInc={() => incQty(p.id)}
                  onDec={() => decQty(p.id)}
                />
              ))}
            </div>
          )}
        </Collapsible>
      </div>

      {/* CART DRAWER */}
      {cartOpen && (
        <CartDrawer
          cart={cart}
          products={products}
          onClose={() => setCartOpen(false)}
          onInc={incQty}
          onDec={decQty}
          onRemove={removeItem}
          addresses={addresses}
          selectedAddressId={defaultAddressId}
          onSelectAddress={markDefaultAddress}
          onCheckout={handleCheckout}
          checkoutLoading={orderLoading}
          checkoutError={orderError}
        />
      )}
    </div>
  );
}
