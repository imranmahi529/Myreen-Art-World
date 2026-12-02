// Myreen's Art World — starter interactions. No real payment or public child contact details.
document.addEventListener('DOMContentLoaded', () => {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const intro = document.getElementById('introScreen');
  if (intro) {
    const finish = () => intro.classList.add('done');
    document.getElementById('skipIntro')?.addEventListener('click', finish);
    window.setTimeout(finish, 3400);
  }

  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('mainNav');
  toggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? '×' : '☰';
  });

  const buddy = document.getElementById('buddyButton');
  const popover = document.getElementById('buddyPopover');
  buddy?.addEventListener('click', () => popover.classList.toggle('open'));
  document.getElementById('closeBuddy')?.addEventListener('click', () => popover.classList.remove('open'));

  document.querySelectorAll('[data-filter]').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-filter]').forEach(b => b.classList.remove('active'));
      button.classList.add('active');
      const filter = button.dataset.filter;
      document.querySelectorAll('.gallery-grid [data-kind]').forEach(card => {
        card.hidden = filter !== 'all' && card.dataset.kind !== filter;
      });
    });
  });

  document.querySelectorAll('[data-shop-filter]').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-shop-filter]').forEach(b => b.classList.remove('active'));
      button.classList.add('active');
      const filter = button.dataset.shopFilter;
      document.querySelectorAll('.product-card').forEach(card => {
        card.hidden = filter !== 'all' && card.dataset.category !== filter;
      });
    });
  });

  const CART_KEY = 'myreen_art_world_cart_v1';
  const readCart = () => {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }
    catch { return []; }
  };
  const saveCart = cart => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
  };
  const updateCartCount = () => {
    const count = readCart().reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll('.cart-count').forEach(el => el.textContent = count);
  };
  updateCartCount();

  document.querySelectorAll('.add-to-cart').forEach(button => {
    button.addEventListener('click', () => {
      const cart = readCart();
      const id = button.dataset.id;
      const existing = cart.find(item => item.id === id);
      if (existing) existing.qty += 1;
      else cart.push({id, name: button.dataset.name, price: Number(button.dataset.price), qty: 1});
      saveCart(cart);
      const original = button.textContent;
      button.textContent = 'Added ✓';
      window.setTimeout(() => button.textContent = original, 1100);
    });
  });

  const cartItems = document.getElementById('cartItems');
  if (cartItems) {
    const renderCart = () => {
      const cart = readCart();
      const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
      document.getElementById('cartSubtotal').textContent = `৳ ${subtotal}`;
      document.getElementById('cartTotal').textContent = `৳ ${subtotal}`;
      document.getElementById('requestOrder').disabled = cart.length === 0;
      if (!cart.length) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is waiting for something lovely. <a href="shop.html">Explore the shop ↗</a></p>';
        return;
      }
      cartItems.innerHTML = cart.map(item => `
        <div class="cart-row">
          <div><b>${escapeHTML(item.name)}</b><small>৳ ${item.price} each</small></div>
          <div class="qty-control"><button data-action="minus" data-id="${item.id}" aria-label="Decrease quantity">−</button><b>${item.qty}</b><button data-action="plus" data-id="${item.id}" aria-label="Increase quantity">+</button></div>
          <button class="remove-item" data-action="remove" data-id="${item.id}">Remove</button>
        </div>`).join('');
    };
    cartItems.addEventListener('click', event => {
      const button = event.target.closest('button[data-action]');
      if (!button) return;
      const cart = readCart();
      const item = cart.find(entry => entry.id === button.dataset.id);
      if (!item) return;
      if (button.dataset.action === 'plus') item.qty += 1;
      if (button.dataset.action === 'minus') item.qty = Math.max(1, item.qty - 1);
      if (button.dataset.action === 'remove') cart.splice(cart.indexOf(item), 1);
      saveCart(cart); renderCart();
    });
    renderCart();
    document.getElementById('requestOrder').addEventListener('click', () => {
      alert('This is a demo cart. Please ask a parent or guardian to review the items and arrange any real order safely. No order or payment has been sent.');
    });
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  }
});