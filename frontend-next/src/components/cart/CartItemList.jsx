import { CartItem } from "@/components/cart/CartItem";

export function CartItemList({
  items,
  disabled,
  onUpdate,
  onRemove,
}) {
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <li key={item.productId}>
          <CartItem
            item={item}
            disabled={disabled}
            onUpdate={onUpdate}
            onRemove={onRemove}
          />
        </li>
      ))}
    </ul>
  );
}
