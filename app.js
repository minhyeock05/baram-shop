import {
  addItem,
  formatPrice,
  removeItem,
  setQuantity,
  summarize
} from "./cart.js";
import { filterProducts } from "./search.js";
import { loadCart, saveCart } from "./storage.js";

const productSection = document.querySelector("#shop-section");
let messageElement = document.querySelector("#message");
let productList = document.querySelector("#products");
let countElement = document.querySelector("#count");
const cartList = document.querySelector("#cart");
const summaryElement = document.querySelector("#summary");

const state = {
  cart: []
};

if (!messageElement) {
  messageElement = document.createElement("p");
  messageElement.id = "message";
  messageElement.setAttribute("role", "status");
  (productSection || document.body).appendChild(messageElement);
}

if (!productList) {
  productList = document.createElement("ul");
  productList.id = "products";
  productList.className = "products";
  (productSection || document.body).appendChild(productList);
}

if (!countElement) {
  countElement = document.createElement("p");
  countElement.id = "count";
  productList.before(countElement);
}

const productImages = {
  P01: { src: "images/mug_photo.png", description: "부드러운 바람의 느낌을 담은 크림색 머그컵입니다." },
  P02: { src: "images/pouch_photo.png", description: "작지만 넉넉하게 사용할 수 있는 데일리 파우치입니다." },
  P03: { src: "images/note_photo.png", description: "기록하기 좋은 깔끔한 바람상점 로고 노트입니다." }
};

const originalProducts = [];
const searchInput = document.querySelector("#search");
const resetButton = document.querySelector("#reset");

function renderProducts(products) {
  productList.replaceChildren();
  countElement.textContent = `상품 ${products.length}개`;

  for (const product of products) {
    const cardItem = document.createElement("li");
    cardItem.className = "product-card";

    const card = document.createElement("article");

    const imageInfo = productImages[product.id];
    if (imageInfo) {
      const image = document.createElement("img");
      image.className = "product-image";
      image.src = imageInfo.src;
      image.alt = String(product.name);
      card.appendChild(image);

      const description = document.createElement("p");
      description.className = "product-description";
      description.textContent = imageInfo.description;
      card.appendChild(description);
    }

    const name = document.createElement("h2");
    name.textContent = String(product.name);
    card.appendChild(name);

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = formatPrice(product.price);
    card.appendChild(price);

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `${String(product.name)} 담기`;
    button.addEventListener("click", () => {
      update(() => addItem(state.cart, product.id, 1));
    });
    card.appendChild(button);

    cardItem.appendChild(card);
    productList.appendChild(cardItem);
  }
}

function renderCart() {
  cartList.replaceChildren();

  if (state.cart.length === 0) {
    summaryElement.textContent = "장바구니가 비어 있습니다.";
    return;
  }

  const summary = summarize(state.cart, originalProducts);
  summaryElement.textContent =
    `소계 ${formatPrice(summary.subtotal)} · ` +
    `배송비 ${formatPrice(summary.shipping)} · ` +
    `합계 ${formatPrice(summary.payable)}`;

  for (const cartItem of state.cart) {
    const product = originalProducts.find((item) => item.id === cartItem.productId);
    if (!product) {
      continue;
    }

    const listItem = document.createElement("li");

    const name = document.createElement("p");
    name.textContent = String(product.name);
    listItem.appendChild(name);

    const price = document.createElement("p");
    price.textContent = formatPrice(product.price);
    listItem.appendChild(price);

    const quantityLabel = document.createElement("label");
    quantityLabel.textContent = `${String(product.name)} 수량`;

    const quantityInput = document.createElement("input");
    quantityInput.type = "number";
    quantityInput.min = "1";
    quantityInput.max = "99";
    quantityInput.step = "1";
    quantityInput.value = String(cartItem.quantity);
    quantityInput.setAttribute("aria-label", `${String(product.name)} 수량`);
    quantityInput.addEventListener("change", () => {
      update(() => setQuantity(
        state.cart,
        cartItem.productId,
        Number(quantityInput.value)
      ));
    });

    quantityLabel.appendChild(quantityInput);
    listItem.appendChild(quantityLabel);

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = `${String(product.name)} 삭제`;
    removeButton.addEventListener("click", () => {
      update(() => removeItem(state.cart, cartItem.productId));
    });
    listItem.appendChild(removeButton);

    cartList.appendChild(listItem);
  }
}

function update(change) {
  try {
    state.cart = change();
  } catch (error) {
    const match = String(error.message).match(/^허용되지 않는 수량: (.+)$/);
    const value = match ? match[1] : "-1";
    messageElement.textContent =
      `허용되지 않는 수량: ${value} (1~99 사이의 정수만 입력할 수 있습니다)`;
    return;
  }

  messageElement.textContent = "";
  renderCart();

  try {
    saveCart(localStorage, state.cart);
  } catch {
    messageElement.textContent = "장바구니를 저장하지 못했습니다.";
  }
}

function showFilteredProducts() {
  const filteredProducts = filterProducts(originalProducts, searchInput.value);

  renderProducts(filteredProducts);

  if (filteredProducts.length === 0) {
    messageElement.textContent = "검색 결과가 없습니다. 검색 초기화를 눌러 전체 상품을 보세요.";
  } else {
    messageElement.textContent = "";
  }
}

if (searchInput) {
  searchInput.addEventListener("input", showFilteredProducts);
}

if (resetButton) {
  resetButton.addEventListener("click", () => {
    if (searchInput) {
      searchInput.value = "";
    }
    messageElement.textContent = "";
    renderProducts(filterProducts(originalProducts, ""));
  });
}

async function loadProducts() {
  try {
    const response = await fetch("products.json");

    if (!response.ok) {
      messageElement.textContent = `상품 데이터를 불러오지 못했습니다. (HTTP ${response.status})`;
      productList.replaceChildren();
      return;
    }

    let products;
    try {
      products = await response.json();
    } catch {
      messageElement.textContent = "상품 데이터 형식이 올바르지 않습니다.";
      productList.replaceChildren();
      return;
    }

    if (!Array.isArray(products)) {
      messageElement.textContent = "상품 데이터 형식이 올바르지 않습니다.";
      productList.replaceChildren();
      return;
    }

    const validProducts = products.filter((product) =>
      product &&
      Number.isInteger(product.price) &&
      product.price >= 0
    );

    originalProducts.push(...validProducts);

    const { cart, warning } = loadCart(localStorage, originalProducts);
    state.cart = cart;
    renderCart();

    if (originalProducts.length === 0) {
      messageElement.textContent = warning || "등록된 상품이 없습니다.";
      return;
    }

    messageElement.textContent = warning || "";
    renderProducts(filterProducts(originalProducts, ""));
  } catch (error) {
    messageElement.textContent = "상품 데이터를 불러오지 못했습니다.";
    productList.replaceChildren();
  }
}

loadProducts();
