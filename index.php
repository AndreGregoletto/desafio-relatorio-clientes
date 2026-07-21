<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Relatório interativo de clientes">
    <title>Relatório de Clientes</title>
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
    <header class="page-header">
        <div class="container header-content">
            <div>
                <p class="eyebrow">Desafio técnico</p>
                <h1>Relatório de clientes</h1>
                <p class="subtitle">Consulte, filtre, ordene e exporte os dados disponibilizados pela API PHP.</p>
            </div>

            <button class="button button-secondary print-hidden" id="printButton" type="button">
                Imprimir relatório
            </button>
        </div>
    </header>

    <main class="container">
        <section class="metrics" aria-label="Resumo do relatório">
            <article class="metric-card">
                <span class="metric-label">Clientes encontrados</span>
                <strong class="metric-value" id="totalClients">-</strong>
            </article>

            <article class="metric-card">
                <span class="metric-label">Cidades no resultado</span>
                <strong class="metric-value" id="totalCities">-</strong>
            </article>

            <article class="metric-card">
                <span class="metric-label">Cidade com mais clientes</span>
                <strong class="metric-value metric-value-text" id="topCity">-</strong>
            </article>
        </section>

        <section class="report-card" aria-labelledby="reportTitle">
            <div class="report-heading">
                <div>
                    <h2 id="reportTitle">Dados cadastrais</h2>
                    <p id="reportStatus" class="status-message" role="status" aria-live="polite">
                        Carregando dados...
                    </p>
                </div>

                <button class="button button-primary print-hidden" id="exportButton" type="button" disabled>
                    Exportar CSV
                </button>
            </div>

            <div class="filters print-hidden">
                <label class="field field-search">
                    <span>Buscar</span>
                    <input
                        id="searchInput"
                        type="search"
                        placeholder="Nome, e-mail, cidade ou telefone"
                        autocomplete="off"
                    >
                </label>

                <label class="field">
                    <span>Cidade</span>
                    <select id="cityFilter">
                        <option value="">Todas as cidades</option>
                    </select>
                </label>

                <label class="field field-small">
                    <span>Itens por página</span>
                    <select id="pageSize">
                        <option value="10">10</option>
                        <option value="20">20</option>
                        <option value="50">50</option>
                    </select>
                </label>
            </div>

            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th scope="col">
                                <button class="sort-button" type="button" data-sort="id">ID</button>
                            </th>
                            <th scope="col">
                                <button class="sort-button" type="button" data-sort="nome">Nome</button>
                            </th>
                            <th scope="col">
                                <button class="sort-button" type="button" data-sort="email">E-mail</button>
                            </th>
                            <th scope="col">
                                <button class="sort-button" type="button" data-sort="cidade">Cidade</button>
                            </th>
                            <th scope="col">Telefone</th>
                        </tr>
                    </thead>
                    <tbody id="reportBody"></tbody>
                </table>

                <div id="emptyState" class="empty-state" hidden>
                    Nenhum cliente corresponde aos filtros selecionados.
                </div>
            </div>

            <div class="pagination print-hidden" aria-label="Paginação">
                <button class="button button-secondary" id="previousPage" type="button" disabled>
                    Anterior
                </button>
                <span id="pageInfo">Página 1 de 1</span>
                <button class="button button-secondary" id="nextPage" type="button" disabled>
                    Próxima
                </button>
            </div>
        </section>
    </main>

    <footer class="container page-footer">
        <span>Aplicação desenvolvida com PHP, HTML, CSS e JavaScript puro.</span>
    </footer>

    <script src="assets/js/app.js" defer></script>
</body>
</html>
