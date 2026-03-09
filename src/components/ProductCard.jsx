import Stars from "./Stars";
import { IconPlus } from "./Icons";

export default function ProductCard({ product, qty, onAdd, onInc, onDec }) {
  return (
    <div className="product-card" style={{ animationDelay: `${(product.id % 10) * 0.04}s` }}>
      <div className="product-img-wrap">
        <img src={product.image} alt={product.title} loading="lazy" />
      </div>
      <div className="product-info">
        <div className="product-category">{product.category}</div>
        <div className="product-title">{product.title}</div>
        <div className="product-rating">
          <Stars rating={product.rating?.rate || 0} />
          <span className="rating-count">({product.rating?.count || 0})</span>
        </div>
        <div className="product-footer">
          <div className="product-price">${product.price.toFixed(2)}</div>
          {qty === 0 ? (
            <button className="add-cart-btn" onClick={() => onAdd(product)}>
              <IconPlus /> Add
            </button>
          ) : (
            <div className="qty-control">
              <button className="qty-btn" onClick={onDec}>
                −
              </button>
              <span className="qty-num">{qty}</span>
              <button className="qty-btn" onClick={onInc}>
                +
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
