const state = {
  category: 'all',
  searchQuery: '',
  sortBy: 'default',
  cart: []
};

const products = [
  { id: 1, name: 'Smartwatch', category: 'Electronics', price: 2499, rating: 4.7, badge: 'Best seller', image: 'assets/aether_watch.png' },
  { id: 2, name: 'Wireless Earbuds', category: 'Audio', price: 1799, rating: 4.5, badge: 'Trending', image: 'assets/aether_buds.png' },
  { id: 3, name: 'Backpack', category: 'Fashion', price: 1299, rating: 4.3, badge: 'New arrival', image: 'assets/aether_keyboard.png' },
  { id: 4, name: 'Desk Lamp', category: 'Home', price: 799, rating: 4.6, badge: 'Popular', image: 'assets/aether_speaker.png' },
  { id: 5, name: 'Running Shoes', category: 'Fashion', price: 2199, rating: 4.4, badge: 'Limited', image: 'assets/watch_new.png' },
  { id: 6, name: 'Bluetooth Speaker', category: 'Audio', price: 1999, rating: 4.8, badge: 'Top rated', image: 'assets/aether_speaker.png' },
  { id: 7, name: 'Fitness Band', category: 'Electronics', price: 999, rating: 4.2, badge: 'Budget', image: 'assets/aether_watch.png' },
  { id: 8, name: 'Kitchen Set', category: 'Home', price: 2999, rating: 4.6, badge: 'Best value', image: 'assets/aether_keyboard.png' }
];

const categories = ['all', ...new Set(products.map(product => product.category))];

const DOM = {
  categoryList: document.getElementById('category-list'),
  productGrid: document.getElementById('product-grid'),
  productCount: document.getElementById('product-count'),
  searchInput: document.getElementById('search-input'),
  searchBtn: document.getElementById('search-btn'),
  sortSelect: document.getElementById('sort-select'),
  cartCount: document.getElementById('cart-count'),
  cartToggleBtn: document.getElementById('cart-toggle-btn'),
  drawerOverlay: document.getElementById('drawer-overlay'),
  cartDrawer: document.getElementById('cart-drawer'),
  closeCartBtn: document.getElementById('close-cart-btn'),
  cartItemsList: document.getElementById('cart-items-list'),
  cartItemsCount: document.getElementById('cart-items-count'),
  cartSubtotal: document.getElementById('cart-subtotal'),
  checkoutBtn: document.getElementById('checkout-btn'),
  checkoutOverlay: document.getElementById('checkout-overlay'),
  checkoutCloseBtn: document.getElementById('checkout-close-btn'),
  checkoutSummary: document.getElementById('checkout-summary'),
  checkoutTotal: document.getElementById('checkout-total'),
  checkoutConfirmBtn: document.getElementById('checkout-confirm-btn'),
  shopNowBtn: document.getElementById('shop-now-btn'),
  toastContainer: document.getElementById('toast-container')
};

function formatPrice(value) {
  return `₹${value.toLocaleString('en-IN')}`;
}

function getCartQuantity() {
  return state.cart.reduce((sum, item) => sum + item.quantity, 0);
}

function getCartSubtotal() {
  return state.cart.reduce((sum, item) => {
    const product = products.find(product => product.id === item.productId);
    return product ? sum + product.price * item.quantity : sum;
  }, 0);
}

function updateCartCount() {
  DOM.cartCount.textContent = getCartQuantity();
}

function renderCategories() {
  DOM.categoryList.innerHTML = categories.map(category => {
    const label = category === 'all' ? 'All' : category;
    const activeClass = state.category === category ? 'active' : '';
    return `<button class="category-chip ${activeClass}" data-category="${category}">${label}</button>`;
  }).join('');
}

function getFilteredProducts() {
  return products
    .filter(product => {
      const matchesCategory = state.category === 'all' || product.category === state.category;
      const query = state.searchQuery.trim().toLowerCase();
      return matchesCategory && (query === '' || product.name.toLowerCase().includes(query) || product.category.toLowerCase().includes(query));
    })
    .sort((a, b) => {
      if (state.sortBy === 'price-low') return a.price - b.price;
      if (state.sortBy === 'price-high') return b.price - a.price;
      if (state.sortBy === 'rating') return b.rating - a.rating;
      return a.id - b.id;
    });
}

function renderProducts() {
  const filtered = getFilteredProducts();
  DOM.productCount.textContent = `Showing ${filtered.length} items`;
  DOM.productGrid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <img src="${product.image}" alt="${product.name}" />
      <div class="product-card-content">
        <span class="product-badge">${product.badge}</span>
        <h3>${product.name}</h3>
        <p>${product.category}</p>
        <div class="product-price-row">
          <span class="price">${formatPrice(product.price)}</span>
          <span>${product.rating.toFixed(1)} ★</span>
        </div>
        <button type="button" data-id="${product.id}" class="add-cart-btn">Add to cart</button>
      </div>
    </article>
  `).join('');
}

function openCartDrawer() {
  renderCartDrawer();
  DOM.drawerOverlay.classList.add('open');
  DOM.cartDrawer.classList.add('open');
}

function closeCartDrawer() {
  DOM.drawerOverlay.classList.remove('open');
  DOM.cartDrawer.classList.remove('open');
}

function renderCartDrawer() {
  const quantity = getCartQuantity();
  DOM.cartItemsCount.textContent = `${quantity} item${quantity === 1 ? '' : 's'}`;
  DOM.cartSubtotal.textContent = formatPrice(getCartSubtotal());

  if (state.cart.length === 0) {
    DOM.cartItemsList.innerHTML = `
      <div class="cart-empty">
        <p>Your cart is empty. Add items to proceed.</p>
      </div>
    `;
    DOM.checkoutBtn.disabled = true;
    return;
  }

  DOM.checkoutBtn.disabled = false;
  DOM.cartItemsList.innerHTML = state.cart.map(item => {
    const product = products.find(product => product.id === item.productId);
    if (!product) return '';
    return `
      <div class="cart-item" data-id="${item.productId}">
        <h4>${product.name}</h4>
        <p>${product.category} · ${formatPrice(product.price)}</p>
        <div class="qty-controls">
          <button class="qty-btn" data-action="decrease" data-id="${item.productId}">-</button>
          <span>${item.quantity}</span>
          <button class="qty-btn" data-action="increase" data-id="${item.productId}">+</button>
          <button class="qty-btn remove" data-action="remove" data-id="${item.productId}">Remove</button>
        </div>
      </div>
    `;
  }).join('');
}

function addToCart(productId) {
  const existingItem = state.cart.find(item => item.productId === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    state.cart.push({ productId, quantity: 1 });
  }
  updateCartCount();
  renderCartDrawer();
  showToast('Added to cart');
}

function updateCartItem(productId, action) {
  const item = state.cart.find(item => item.productId === productId);
  if (!item) return;

  if (action === 'increase') {
    item.quantity += 1;
  } else if (action === 'decrease') {
    item.quantity -= 1;
    if (item.quantity <= 0) {
      state.cart = state.cart.filter(cartItem => cartItem.productId !== productId);
    }
  } else if (action === 'remove') {
    state.cart = state.cart.filter(cartItem => cartItem.productId !== productId);
  }

  updateCartCount();
  renderCartDrawer();
}

function openCheckoutModal() {
  if (getCartQuantity() === 0) {
    showToast('Your cart is empty');
    return;
  }
  closeCartDrawer();
  renderCheckoutSummary();
  DOM.checkoutOverlay.classList.add('open');
}

function closeCheckoutModal() {
  DOM.checkoutOverlay.classList.remove('open');
}

function renderCheckoutSummary() {
  DOM.checkoutSummary.innerHTML = state.cart.map(item => {
    const product = products.find(product => product.id === item.productId);
    if (!product) return '';
    return `
      <div class="checkout-summary-item">
        <span>${product.name} × ${item.quantity}</span>
        <span>${formatPrice(product.price * item.quantity)}</span>
      </div>
    `;
  }).join('');
  DOM.checkoutTotal.textContent = formatPrice(getCartSubtotal());
}

function completeCheckout() {
  if (getCartQuantity() === 0) {
    showToast('Cart is empty');
    closeCheckoutModal();
    return;
  }
  state.cart = [];
  updateCartCount();
  renderCartDrawer();
  closeCheckoutModal();
  showToast('Order confirmed — thank you!');
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  DOM.toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 2800);
}

function handleEvents() {
  DOM.cartToggleBtn.addEventListener('click', openCartDrawer);
  DOM.closeCartBtn.addEventListener('click', closeCartDrawer);
  DOM.drawerOverlay.addEventListener('click', () => {
    closeCartDrawer();
    closeCheckoutModal();
  });

  DOM.checkoutBtn.addEventListener('click', openCheckoutModal);
  DOM.checkoutCloseBtn.addEventListener('click', closeCheckoutModal);
  DOM.checkoutOverlay.addEventListener('click', event => {
    if (event.target === DOM.checkoutOverlay) {
      closeCheckoutModal();
    }
  });
  DOM.checkoutConfirmBtn.addEventListener('click', completeCheckout);

  DOM.categoryList.addEventListener('click', event => {
    const button = event.target.closest('.category-chip');
    if (!button) return;
    state.category = button.dataset.category;
    renderCategories();
    renderProducts();
  });

  DOM.searchInput.addEventListener('input', event => {
    state.searchQuery = event.target.value;
    renderProducts();
  });

  DOM.searchBtn.addEventListener('click', () => {
    state.searchQuery = DOM.searchInput.value;
    renderProducts();
  });

  DOM.sortSelect.addEventListener('change', event => {
    state.sortBy = event.target.value;
    renderProducts();
  });

  DOM.productGrid.addEventListener('click', event => {
    const button = event.target.closest('.add-cart-btn');
    if (!button) return;
    const productId = Number(button.dataset.id);
    addToCart(productId);
  });

  DOM.cartItemsList.addEventListener('click', event => {
    const button = event.target.closest('.qty-btn');
    if (!button) return;
    const productId = Number(button.dataset.id);
    const action = button.dataset.action;
    updateCartItem(productId, action);
  });

  DOM.shopNowBtn.addEventListener('click', () => {
    document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
  });
}

function init() {
  renderCategories();
  renderProducts();
  updateCartCount();
  renderCartDrawer();
  handleEvents();
}

window.addEventListener('DOMContentLoaded', init);
