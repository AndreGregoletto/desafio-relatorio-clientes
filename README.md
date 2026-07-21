# Relatório de Clientes

## Tecnologias utilizadas

- PHP 8.3
- Apache HTTP Server
- HTML5
- CSS3
- JavaScript puro
- Fetch API para requisições AJAX
- Docker
- Docker Compose

O projeto não utiliza banco de dados. Os dados são carregados de um arquivo PHP localizado em `data/clientes.php`.

## Como subir o ambiente com Docker

### Pré-requisitos

- Docker Desktop ou Docker Engine
- Docker Compose

Na raiz do projeto, execute:

```bash
docker compose up --build -d
```

## Porta e endereço para teste

A aplicação ficará disponível na porta `8080`:

```text
http://localhost:8080
```

O endpoint PHP pode ser testado diretamente em:

```text
http://localhost:8080/api/clientes.php?action=report
```

## Encerrar o ambiente

```bash
docker compose down
```

## Execução sem Docker

Com PHP 8.1 ou superior instalado, execute na raiz do projeto:

```bash
php -S localhost:8080 -t .
```

Depois, acesse:

```text
http://localhost:8080
```