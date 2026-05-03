const API_URL = 'https://api.pokemontcg.io/v2/cards?pageSize=40&q=images.large:*';
const cardsGrid = document.getElementById('cardsGrid');
const loader = document.getElementById('loader');
const searchInput = document.getElementById('searchInput');
const typeFilter = document.getElementById('typeFilter');
const sortSelect = document.getElementById('sortSelect');
const boughtList = document.getElementById('boughtList');
const totalCards = document.getElementById('totalCards');
const totalBought = document.getElementById('totalBought');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');
const closeModal = document.getElementById('closeModal');
const closeModalBackdrop = document.getElementById('closeModalBackdrop');
const toast = document.getElementById('toast');
const paypalContainer = document.getElementById('paypal-button-container');
const demoPaymentBtn = document.getElementById('demoPaymentBtn');

let allCards = [];
let currentCard = null;
let boughtCards = JSON.parse(localStorage.getItem('pokecards-bought')) || [];

const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD'
});

window.addEventListener('DOMContentLoaded', () => {
  loadCards();
  setupEvents();
  revealOnScroll();
  updateBoughtList();
});

function setupEvents() {
  searchInput.addEventListener('input', renderCards);
  typeFilter.addEventListener('change', renderCards);
  sortSelect.addEventListener('change', renderCards);
  closeModal.addEventListener('click', hideModal);
  closeModalBackdrop.addEventListener('click', hideModal);
  demoPaymentBtn.addEventListener('click', () => processSuccessfulPayment(currentCard));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hideModal();
  });
}

async function loadCards() {
  try {
    loader.classList.remove('hidden');

    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('No se pudo conectar con Pokémon TCG API');

    const result = await response.json();

    allCards = result.data.map((card, index) => {
      const marketPrice =
        card.tcgplayer?.prices?.holofoil?.market ||
        card.tcgplayer?.prices?.reverseHolofoil?.market ||
        card.tcgplayer?.prices?.normal?.market ||
        card.cardmarket?.prices?.averageSellPrice ||
        Number((4.99 + index * 1.35).toFixed(2));

      const rarity = card.rarity || 'Common';
      const isExclusive = isExclusiveCard(rarity, marketPrice);

      return {
        id: card.id,
        name: card.name,
        image: card.images.large || card.images.small,
        types: card.types || ['Colorless'],
        price: Number(marketPrice.toFixed(2)),
        rarity,
        set: card.set?.name || 'Unknown Set',
        artist: card.artist || 'Unknown',
        hp: card.hp || 'N/A',
        unique: isExclusive
      };
    });

    fillTypeFilter();
    renderCards();
    updateStats();
  } catch (error) {
    cardsGrid.innerHTML = `
      <div class="empty-state">
        ❌ No se pudieron cargar las cartas Pokémon TCG.<br>
        Revisa tu conexión a internet.<br>
        Detalle: ${error.message}
      </div>
    `;
    showToast('No se pudieron cargar cartas Pokémon TCG.', 'error');
  } finally {
    loader.classList.add('hidden');
  }
}

function isExclusiveCard(rarity, price) {
  const exclusiveRarities = [
    'Rare Holo',
    'Rare Ultra',
    'Rare Secret',
    'Rare Rainbow',
    'Rare Shiny',
    'Rare Shiny GX',
    'Rare Holo GX',
    'Rare Holo EX',
    'Rare Holo V',
    'Rare Holo VMAX',
    'Rare Holo VSTAR',
    'Amazing Rare',
    'LEGEND'
  ];

  return exclusiveRarities.includes(rarity) || price >= 20;
}

function fillTypeFilter() {
  const types = [...new Set(allCards.flatMap(card => card.types))].sort();

  typeFilter.innerHTML = '<option value="all">Todos los tipos</option>';

  types.forEach(type => {
    const option = document.createElement('option');
    option.value = type;
    option.textContent = type;
    typeFilter.appendChild(option);
  });
}

function renderCards() {
  const search = searchInput.value.toLowerCase().trim();
  const selectedType = typeFilter.value;
  const sort = sortSelect.value;

  let cards = allCards.filter(card => {
    const matchesSearch = card.name.toLowerCase().includes(search);
    const matchesType = selectedType === 'all' || card.types.includes(selectedType);
    return matchesSearch && matchesType;
  });

  if (sort === 'priceAsc') cards.sort((a, b) => a.price - b.price);
  if (sort === 'priceDesc') cards.sort((a, b) => b.price - a.price);
  if (sort === 'nameAsc') cards.sort((a, b) => a.name.localeCompare(b.name));

  if (!cards.length) {
    cardsGrid.innerHTML = '<div class="empty-state">No se encontraron cartas con ese filtro.</div>';
    return;
  }

  cardsGrid.innerHTML = cards.map((card, index) => {
    const isBought = boughtCards.some(item => item.id === card.id);

    return `
      <article class="card ${isBought ? 'bought' : ''}" style="animation-delay:${index * 35}ms">
        ${card.unique ? '<span class="unique-label">Carta Exclusiva</span>' : ''}
        ${isBought ? '<span class="owned-label">🔓 Adquirida</span>' : ''}

        <img class="card-image" src="${card.image}" alt="${card.name}">

        <h3>${card.name}</h3>

        <div class="types">
          ${card.types.map(type => `<span class="type-pill">${type}</span>`).join('')}
        </div>

        <p class="card-meta">${card.rarity}</p>
        <p class="card-meta">${card.set}</p>

        <div class="price-row">
          <span class="price">${formatter.format(card.price)}</span>
          <button class="btn btn-primary buy-btn" onclick="openPurchase('${card.id}')">
            ${isBought ? 'Ver carta' : 'Comprar'}
          </button>
        </div>
      </article>
    `;
  }).join('');
}

function openPurchase(cardId) {
  currentCard = allCards.find(card => card.id === cardId);

  if (!currentCard) {
    showToast('No se encontró la carta seleccionada.', 'error');
    return;
  }

  const isBought = boughtCards.some(item => item.id === currentCard.id);

  modalBody.innerHTML = `
    <div class="modal-card-detail">
      <img src="${currentCard.image}" alt="${currentCard.name}">

      <p class="eyebrow">
        ${currentCard.unique ? 'Carta Pokémon Exclusiva' : 'Carta Pokémon TCG'}
      </p>

      <h3>${currentCard.name}</h3>

      <div class="types" style="justify-content:center">
        ${currentCard.types.map(type => `<span class="type-pill">${type}</span>`).join('')}
      </div>

      <p>Rareza: <strong>${currentCard.rarity}</strong></p>
      <p>Set: <strong>${currentCard.set}</strong></p>
      <p>HP: <strong>${currentCard.hp}</strong></p>
      <p>Artista: <strong>${currentCard.artist}</strong></p>
      <p>Precio: <strong class="price">${formatter.format(currentCard.price)}</strong></p>

      <p>
        ${isBought
          ? 'Esta carta ya está desbloqueada en tus compras.'
          : 'Al confirmar el pago con PayPal Sandbox, la carta se desbloqueará automáticamente.'}
      </p>
    </div>
  `;

  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
  paypalContainer.innerHTML = '';
  demoPaymentBtn.classList.add('hidden');

  if (isBought) return;

  setTimeout(() => renderPayPalButton(currentCard), 200);
}

function renderPayPalButton(card) {
  paypalContainer.innerHTML = '';
  demoPaymentBtn.classList.add('hidden');

  if (!window.paypal) {
    paypalContainer.innerHTML = '<p class="empty-state">PayPal no cargó correctamente. Puedes usar simulación para pruebas locales.</p>';
    demoPaymentBtn.classList.remove('hidden');
    return;
  }

  window.paypal.Buttons({
    style: {
      layout: 'vertical',
      color: 'gold',
      shape: 'pill',
      label: 'paypal'
    },

    createOrder: (data, actions) => {
      return actions.order.create({
        purchase_units: [
          {
            description: `Compra de carta ${card.name} - ${card.set}`,
            amount: {
              currency_code: 'USD',
              value: card.price.toFixed(2)
            }
          }
        ]
      });
    },

    onApprove: async (data, actions) => {
      console.log('Pago aprobado por PayPal:', data);
      processSuccessfulPayment(card);
    },

    onCancel: () => {
      showToast('Pago cancelado. La carta se mantiene bloqueada.', 'error');
    },

    onError: (error) => {
      console.error('Error PayPal:', error);
      showToast('Falló el pago con PayPal Sandbox.', 'error');
    }
  }).render('#paypal-button-container').catch(error => {
    console.error('Error renderizando PayPal:', error);
    paypalContainer.innerHTML = '<p class="empty-state">PayPal no pudo cargarse. Puedes usar simulación para pruebas locales.</p>';
    demoPaymentBtn.classList.remove('hidden');
  });
}

function processSuccessfulPayment(card) {
  if (!card) return;

  const alreadyBought = boughtCards.some(item => item.id === card.id);

  if (!alreadyBought) {
    boughtCards.push({
      id: card.id,
      name: card.name,
      image: card.image,
      types: card.types,
      price: card.price,
      rarity: card.rarity,
      set: card.set,
      unique: card.unique,
      date: new Date().toLocaleString('es-SV')
    });

    localStorage.setItem('pokecards-bought', JSON.stringify(boughtCards));
  }

  showToast(`✅ Compra exitosa: ${card.name} fue desbloqueada.`, 'success');
  hideModal();
  renderCards();
  updateBoughtList();
  updateStats();

  setTimeout(() => {
    document.getElementById('compradas').scrollIntoView({ behavior: 'smooth' });
  }, 400);
}

function updateBoughtList() {
  if (!boughtCards.length) {
    boughtList.className = 'bought-list empty-state';
    boughtList.textContent = 'Aún no has comprado cartas.';
    updateStats();
    return;
  }

  boughtList.className = 'bought-list';

  boughtList.innerHTML = boughtCards.map(card => `
    <div class="bought-item">
      <img src="${card.image}" alt="${card.name}">
      <span>${card.name}</span>
      <small>${card.rarity || 'Carta TCG'} | ${formatter.format(card.price)}</small>
    </div>
  `).join('');

  updateStats();
}

function updateStats() {
  totalCards.textContent = allCards.length;
  totalBought.textContent = boughtCards.length;
}

function hideModal() {
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
  paypalContainer.innerHTML = '';
}

function showToast(message, type = 'success') {
  toast.textContent = message;
  toast.className = `toast show ${type}`;

  setTimeout(() => {
    toast.className = 'toast';
  }, 3500);
}

function revealOnScroll() {
  const elements = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.15 });

  elements.forEach(element => observer.observe(element));
}