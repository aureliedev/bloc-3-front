import { formatPrice } from '../utils/format.js'

// Une ligne du panier : { id, item }
export default function CartLine({ line, onRemove }) {
  const { item } = line
  return (
    <div className="cart-line">
      <span className="cart-line-icon" aria-hidden="true">
        {item.icon}
      </span>
      <div className="cart-line-info">
        <p className="cart-line-name">{item.name}</p>
        <span className="cart-line-price">{formatPrice(item.price)}</span>
      </div>
      <button className="remove-item" type="button" onClick={onRemove}>
        Retirer
      </button>
    </div>
  )
}
