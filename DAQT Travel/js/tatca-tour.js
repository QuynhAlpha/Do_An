const filterButtons = document.querySelectorAll('.tour-filter');
const tourRows = Array.from(document.querySelectorAll('.tour-row'));

filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
        const region = button.dataset.region;

        filterButtons.forEach((filterButton) => {
            const isActive = filterButton === button;
            filterButton.classList.toggle('active', isActive);
            filterButton.setAttribute('aria-pressed', String(isActive));
        });

        tourRows.forEach((row) => {
            row.hidden = region !== 'all' && row.dataset.region !== region;
        });
    });
});
