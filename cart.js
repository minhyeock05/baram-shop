export function formatPrice(price) {
  return `${price.toLocaleString("ko-KR")}원`;
}

export const MIN_QTY = 1;
export const MAX_QTY = 99;

export function isValidQuantity(qty) {
  return Number.isInteger(qty) && qty >= MIN_QTY && qty <= MAX_QTY;
}

function invalidQuantity(qty) {
  throw new RangeError(`허용되지 않는 수량: ${String(qty)}`);
}

export function addItem(cart, productId, qty = 1) {
  if (!isValidQuantity(qty)) {
    invalidQuantity(qty);
  }

  const existingItem = cart.find((item) => item.productId === productId);

  if (!existingItem) {
    return [...cart, { productId, quantity: qty }];
  }

  const nextQuantity = existingItem.quantity + qty;
  if (!isValidQuantity(nextQuantity)) {
    invalidQuantity(nextQuantity);
  }

  return cart.map((item) =>
    item.productId === productId
      ? { ...item, quantity: nextQuantity }
      : { ...item }
  );
}

export function setQuantity(cart, productId, qty) {
  if (!isValidQuantity(qty)) {
    invalidQuantity(qty);
  }

  return cart.map((item) =>
    item.productId === productId
      ? { ...item, quantity: qty }
      : { ...item }
  );
}

export function removeItem(cart, productId) {
  return cart.filter((item) => item.productId !== productId);
}
