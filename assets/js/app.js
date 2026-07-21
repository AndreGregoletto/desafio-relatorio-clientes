'use strict';

const state = {
    clients: [],
    filteredClients: [],
    search: '',
    city: '',
    sortKey: 'nome',
    sortDirection: 'asc',
    currentPage: 1,
    pageSize: 10,
};

const elements = {
    reportBody: document.querySelector('#reportBody'),
    reportStatus: document.querySelector('#reportStatus'),
    emptyState: document.querySelector('#emptyState'),
    searchInput: document.querySelector('#searchInput'),
    cityFilter: document.querySelector('#cityFilter'),
    pageSize: document.querySelector('#pageSize'),
    previousPage: document.querySelector('#previousPage'),
    nextPage: document.querySelector('#nextPage'),
    pageInfo: document.querySelector('#pageInfo'),
    exportButton: document.querySelector('#exportButton'),
    printButton: document.querySelector('#printButton'),
    totalClients: document.querySelector('#totalClients'),
    totalCities: document.querySelector('#totalCities'),
    topCity: document.querySelector('#topCity'),
    sortButtons: document.querySelectorAll('[data-sort]'),
};

function normalizeText(value) {
    return String(value ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLocaleLowerCase('pt-BR')
        .trim();
}

function formatPhone(phone) {
    const digits = String(phone).replace(/\D/g, '');

    if (digits.length === 11) {
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    }

    if (digits.length === 10) {
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }

    return phone;
}

function compareValues(first, second, key) {
    if (key === 'id') {
        return Number(first[key]) - Number(second[key]);
    }

    return String(first[key]).localeCompare(String(second[key]), 'pt-BR', {
        sensitivity: 'base',
        numeric: true,
    });
}

function applyFiltersAndSort() {
    const search = normalizeText(state.search);

    state.filteredClients = state.clients
        .filter((client) => {
            const matchesCity = !state.city || client.cidade === state.city;
            const searchableContent = normalizeText([
                client.nome,
                client.email,
                client.cidade,
                client.telefone,
            ].join(' '));
            const matchesSearch = !search || searchableContent.includes(search);

            return matchesCity && matchesSearch;
        })
        .sort((first, second) => {
            const result = compareValues(first, second, state.sortKey);
            return state.sortDirection === 'asc' ? result : -result;
        });

    const totalPages = getTotalPages();
    state.currentPage = Math.min(state.currentPage, Math.max(totalPages, 1));

    render();
}

function getTotalPages() {
    return Math.ceil(state.filteredClients.length / state.pageSize);
}

function getCurrentPageClients() {
    const start = (state.currentPage - 1) * state.pageSize;
    return state.filteredClients.slice(start, start + state.pageSize);
}

function createCell(value) {
    const cell = document.createElement('td');
    cell.textContent = value;
    return cell;
}

function renderTable() {
    const fragment = document.createDocumentFragment();
    const pageClients = getCurrentPageClients();

    elements.reportBody.replaceChildren();

    pageClients.forEach((client) => {
        const row = document.createElement('tr');
        row.append(createCell(client.id), createCell(client.nome));

        const emailCell = document.createElement('td');
        const emailLink = document.createElement('a');
        emailLink.href = `mailto:${client.email}`;
        emailLink.textContent = client.email;
        emailCell.append(emailLink);
        row.append(emailCell);

        row.append(createCell(client.cidade));

        const phoneCell = document.createElement('td');
        const phoneLink = document.createElement('a');
        phoneLink.href = `tel:${client.telefone}`;
        phoneLink.textContent = formatPhone(client.telefone);
        phoneCell.append(phoneLink);
        row.append(phoneCell);

        fragment.append(row);
    });

    elements.reportBody.append(fragment);
    elements.emptyState.hidden = state.filteredClients.length > 0;
}

function getMostFrequentCity(clients) {
    if (clients.length === 0) {
        return '-';
    }

    const counts = clients.reduce((result, client) => {
        result[client.cidade] = (result[client.cidade] ?? 0) + 1;
        return result;
    }, {});

    const [city, total] = Object.entries(counts).sort((first, second) => {
        return second[1] - first[1] || first[0].localeCompare(second[0], 'pt-BR');
    })[0];

    return `${city} (${total})`;
}

function renderMetrics() {
    const uniqueCities = new Set(state.filteredClients.map((client) => client.cidade));

    elements.totalClients.textContent = String(state.filteredClients.length);
    elements.totalCities.textContent = String(uniqueCities.size);
    elements.topCity.textContent = getMostFrequentCity(state.filteredClients);
}

function renderPagination() {
    const totalPages = Math.max(getTotalPages(), 1);

    elements.pageInfo.textContent = `Página ${state.currentPage} de ${totalPages}`;
    elements.previousPage.disabled = state.currentPage <= 1;
    elements.nextPage.disabled = state.currentPage >= totalPages;
}

function renderSortIndicators() {
    elements.sortButtons.forEach((button) => {
        const isActive = button.dataset.sort === state.sortKey;
        const indicator = state.sortDirection === 'asc' ? ' ↑' : ' ↓';
        const originalLabel = button.dataset.label ?? button.textContent.trim().replace(/[ ↑↓]$/, '');

        button.dataset.label = originalLabel;
        button.textContent = isActive ? originalLabel + indicator : originalLabel;
        button.setAttribute('aria-sort', isActive ? state.sortDirection : 'none');
    });
}

function render() {
    renderTable();
    renderMetrics();
    renderPagination();
    renderSortIndicators();

    const total = state.filteredClients.length;
    elements.reportStatus.textContent = total === 1
        ? '1 cliente encontrado.'
        : `${total} clientes encontrados.`;
    elements.exportButton.disabled = total === 0;
}

function populateCityFilter() {
    const cities = [...new Set(state.clients.map((client) => client.cidade))]
        .sort((first, second) => first.localeCompare(second, 'pt-BR'));

    const fragment = document.createDocumentFragment();

    cities.forEach((city) => {
        const option = document.createElement('option');
        option.value = city;
        option.textContent = city;
        fragment.append(option);
    });

    elements.cityFilter.append(fragment);
}

function escapeCsv(value) {
    const text = String(value ?? '');
    return `"${text.replaceAll('"', '""')}"`;
}

function exportCsv() {
    const header = ['ID', 'Nome', 'E-mail', 'Cidade', 'Telefone'];
    const rows = state.filteredClients.map((client) => [
        client.id,
        client.nome,
        client.email,
        client.cidade,
        formatPhone(client.telefone),
    ]);

    const csv = [header, ...rows]
        .map((row) => row.map(escapeCsv).join(';'))
        .join('\r\n');

    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'relatorio-clientes.csv';
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

function validateClients(clients) {
    return Array.isArray(clients) && clients.every((client) => (
        Number.isInteger(client.id)
        && typeof client.nome === 'string'
        && typeof client.email === 'string'
        && typeof client.cidade === 'string'
        && typeof client.telefone === 'string'
    ));
}

async function loadClients() {
    try {
        const response = await fetch('api/clientes.php?action=report', {
            headers: { Accept: 'application/json' },
        });
        const payload = await response.json();

        if (!response.ok || payload.success !== true) {
            throw new Error(payload.message ?? 'Erro ao consultar a API.');
        }

        if (!validateClients(payload.data)) {
            throw new Error('A API retornou dados em um formato inesperado.');
        }

        state.clients = payload.data;
        state.filteredClients = payload.data;
        populateCityFilter();
        applyFiltersAndSort();
    } catch (error) {
        console.error(error);
        elements.reportStatus.textContent = error.message;
        elements.reportStatus.classList.add('status-error');
        elements.emptyState.hidden = false;
        elements.emptyState.textContent = 'Não foi possível carregar o relatório. Tente novamente.';
    }
}

function registerEvents() {
    elements.searchInput.addEventListener('input', (event) => {
        state.search = event.target.value;
        state.currentPage = 1;
        applyFiltersAndSort();
    });

    elements.cityFilter.addEventListener('change', (event) => {
        state.city = event.target.value;
        state.currentPage = 1;
        applyFiltersAndSort();
    });

    elements.pageSize.addEventListener('change', (event) => {
        state.pageSize = Number(event.target.value);
        state.currentPage = 1;
        applyFiltersAndSort();
    });

    elements.previousPage.addEventListener('click', () => {
        state.currentPage -= 1;
        render();
    });

    elements.nextPage.addEventListener('click', () => {
        state.currentPage += 1;
        render();
    });

    elements.sortButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const sortKey = button.dataset.sort;

            if (state.sortKey === sortKey) {
                state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
            } else {
                state.sortKey = sortKey;
                state.sortDirection = 'asc';
            }

            state.currentPage = 1;
            applyFiltersAndSort();
        });
    });

    elements.exportButton.addEventListener('click', exportCsv);
    elements.printButton.addEventListener('click', () => window.print());
}

registerEvents();
loadClients();
