const tourGrid = document.getElementById('tourGrid');
const prevBtn = document.querySelector('.carousel-btn.prev');
const nextBtn = document.querySelector('.carousel-btn.next');

function getStep() {
  const firstCard = tourGrid.querySelector('.tour-card:not([hidden])');
  const gap = Number.parseFloat(getComputedStyle(tourGrid).columnGap) || 20;
  return firstCard ? firstCard.offsetWidth + gap : 260;
}

prevBtn.addEventListener('click', () => {
  tourGrid.scrollBy({ left: -getStep(), behavior: 'smooth' });
});

nextBtn.addEventListener('click', () => {
  tourGrid.scrollBy({ left: getStep(), behavior: 'smooth' });
});

const tourFilterButtons = document.querySelectorAll('.tour-filter');
const tourCards = Array.from(tourGrid.querySelectorAll('.tour-card'));
tourFilterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const region = button.dataset.region;
    tourFilterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle('active', isActive);
      filterButton.setAttribute('aria-pressed', String(isActive));
    });
    tourCards.forEach((card) => {
      card.hidden = region !== 'all' && card.dataset.region !== region;
    });
    tourGrid.scrollTo({ left: 0, behavior: 'smooth' });
  });
});

const departureInput = document.getElementById('departure');
const destinationInput = document.getElementById('destination');
const departureOptions = [
  { label: 'Tất cả' },
  { label: 'Hà Nội' },
  { label: 'TP. Hồ Chí Minh' },
  { label: 'Đà Nẵng' },
  { label: 'Nghệ An' }
];
const destinationOptions = [
  { label: 'Nghệ An', image: 'images/nghean.jpg' },
  { label: 'Đà Lạt', image: 'images/dalat.webp' },
  { label: 'Hà Giang', image: 'images/hagiang.jpg' },
  { label: 'Đà Nẵng - Hội An', image: 'images/danang.jpg' },
  { label: 'Phú Quốc', image: 'images/phuquoc.jpg' },
  { label: 'TP.HCM - Địa đạo Củ Chi', image: 'images/cuchi.jpg' },
  { label: 'Sapa', image: 'images/sapa1.webp' }
];

function normalizePlace(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

function setupAutocomplete(input, options) {
  const field = input.closest('.autocomplete-field');
  const list = document.getElementById(input.getAttribute('aria-controls'));
  let activeIndex = -1;

  function closeList() {
    list.classList.remove('is-open');
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    activeIndex = -1;
  }

  function selectOption(option) {
    input.value = option.label;
    closeList();
    input.focus();
  }

  function setActiveOption(index) {
    const buttons = Array.from(list.querySelectorAll('.suggestion-option'));
    if (!buttons.length) return;

    activeIndex = (index + buttons.length) % buttons.length;
    buttons.forEach((button, buttonIndex) => {
      const isActive = buttonIndex === activeIndex;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-selected', String(isActive));
    });
    input.setAttribute('aria-activedescendant', buttons[activeIndex].id);
    buttons[activeIndex].scrollIntoView({ block: 'nearest' });
  }

  function renderOptions() {
    const query = normalizePlace(input.value);
    const matches = options.filter((option) => normalizePlace(option.label).includes(query));
    list.replaceChildren();
    activeIndex = -1;

    if (!matches.length) {
      const emptyMessage = document.createElement('div');
      emptyMessage.className = 'suggestion-empty';
      emptyMessage.textContent = 'Không tìm thấy địa điểm';
      list.appendChild(emptyMessage);
    } else {
      matches.forEach((option, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'suggestion-option';
        button.id = `${list.id}-option-${index}`;
        button.setAttribute('role', 'option');
        button.setAttribute('aria-selected', 'false');

        if (option.image) {
          const image = document.createElement('img');
          image.className = 'suggestion-image';
          image.src = option.image;
          image.alt = '';
          button.appendChild(image);
        } else {
          const icon = document.createElement('span');
          icon.className = 'suggestion-icon';
          icon.setAttribute('aria-hidden', 'true');
          const marker = document.createElement('i');
          marker.className = 'bi bi-geo-alt';
          icon.appendChild(marker);
          button.appendChild(icon);
        }

        const label = document.createElement('span');
        label.textContent = option.label;
        button.appendChild(label);
        button.addEventListener('mousedown', (event) => event.preventDefault());
        button.addEventListener('click', () => selectOption(option));
        list.appendChild(button);
      });
    }

    list.classList.add('is-open');
    input.setAttribute('aria-expanded', 'true');
  }

  input.addEventListener('focus', renderOptions);
  input.addEventListener('input', renderOptions);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!list.classList.contains('is-open')) renderOptions();
      setActiveOption(activeIndex + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!list.classList.contains('is-open')) renderOptions();
      setActiveOption(activeIndex < 0 ? -1 : activeIndex - 1);
    } else if (event.key === 'Enter' && list.classList.contains('is-open')) {
      const buttons = list.querySelectorAll('.suggestion-option');
      if (buttons.length) {
        event.preventDefault();
        buttons[activeIndex < 0 ? 0 : activeIndex].click();
      }
    } else if (event.key === 'Escape') {
      closeList();
    }
  });

  document.addEventListener('click', (event) => {
    if (!field.contains(event.target)) closeList();
  });
}

function clearDeparture() {
  departureInput.value = '';
  departureInput.focus();
}

setupAutocomplete(departureInput, departureOptions);
setupAutocomplete(destinationInput, destinationOptions);

document.querySelector('.clear-btn')?.addEventListener('click', clearDeparture);

document.querySelector('.search-panel .search-btn')?.addEventListener('click', () => {
  const destination = destinationInput.value.trim().toLowerCase();
  const cards = Array.from(tourGrid.querySelectorAll('.tour-card'));

  cards.forEach((card) => {
    card.hidden = Boolean(destination) && !card.textContent.toLowerCase().includes(destination);
  });

  tourGrid.scrollTo({ left: 0, behavior: 'smooth' });
  tourGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
