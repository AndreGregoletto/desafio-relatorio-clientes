<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');


function respond(array $payload, int $statusCode = 200): never
{
    http_response_code($statusCode);

    echo json_encode(
        $payload,
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR
    );

    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    header('Allow: GET');
    respond([
        'success' => false,
        'message' => 'Método não permitido. Utilize GET.',
    ], 405);
}

$action = filter_input(INPUT_GET, 'action', FILTER_UNSAFE_RAW) ?? '';

if ($action !== 'report') {
    respond([
        'success' => false,
        'message' => 'Ação inválida. Utilize action=report.',
    ], 400);
}

try {
    $clientes = require __DIR__ . '/../data/clientes.php';

    respond([
        'success' => true,
        'data' => $clientes,
        'meta' => [
            'total' => count($clientes),
            'generated_at' => date(DATE_ATOM),
        ],
    ]);
} catch (Throwable $exception) {
    error_log($exception->getMessage());

    respond([
        'success' => false,
        'message' => 'Não foi possível carregar os dados do relatório.',
    ], 500);
}
