import { formatPrice } from "./cart.js";

const productSection = document.querySelector("#shop-section");
let messageElement = document.querySelector("#message");
let productList = document.querySelector("#products");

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

const productImages = {
  P01: { src: "images/mug_photo.png", description: "부드러운 바람의 느낌을 담은 크림색 머그컵입니다." },
  P02: { src: "images/pouch_photo.png", description: "작지만 넉넉하게 사용할 수 있는 데일리 파우치입니다." },
  P03: { src: "images/note_photo.png", description: "기록하기 좋은 깔끔한 바람상점 로고 노트입니다." }
};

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

    productList.replaceChildren();

    const validProducts = products.filter((product) =>
      product &&
      Number.isInteger(product.price) &&
      product.price >= 0
    );

    if (validProducts.length === 0) {
      messageElement.textContent = "등록된 상품이 없습니다.";
      return;
    }

    messageElement.textContent = "";

    for (const product of validProducts) {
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
      card.appendChild(button);

      cardItem.appendChild(card);
      productList.appendChild(cardItem);
    }
  } catch (error) {
    messageElement.textContent = "상품 데이터를 불러오지 못했습니다.";
    productList.replaceChildren();
  }
}

loadProducts();
