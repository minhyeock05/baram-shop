const productList = document.querySelector("#product-list");

const productImages = {
  P01: { src: "images/mug_photo.png", description: "부드러운 바람의 느낌을 담은 크림색 머그컵입니다." },
  P02: { src: "images/pouch_photo.png", description: "작지만 넉넉하게 사용할 수 있는 데일리 파우치입니다." },
  P03: { src: "images/note_photo.png", description: "기록하기 좋은 깔끔한 바람상점 로고 노트입니다." }
};

async function loadProducts() {
  try {
    const response = await fetch("products.json");

    if (!response.ok) {
      throw new Error("상품 목록을 불러오지 못했습니다.");
    }

    const products = await response.json();

    productList.innerHTML = products
      .map((product) => `
        <article class="product-card">
          <img class="product-image" src="${productImages[product.id].src}" alt="${product.name}">
          <h2>${product.name}</h2>
          <p class="product-description">${productImages[product.id].description}</p>
          <p class="product-price">${product.price.toLocaleString("ko-KR")}원</p>
        </article>
      `)
      .join("");
  } catch (error) {
    productList.textContent = error.message;
  }
}

loadProducts();
