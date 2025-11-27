<?php

declare(strict_types=1);

/**
 * FashionDevil JTL-Connector Endpoint for Saleor
 *
 * This endpoint handles JSON-RPC style requests from JTL-Wawi
 * and translates them to Saleor GraphQL API calls.
 */

require_once __DIR__ . '/../vendor/autoload.php';

use FashionDevil\JtlConnector\Application;

// Error handling
set_error_handler(function ($severity, $message, $file, $line) {
    throw new \ErrorException($message, 0, $severity, $file, $line);
});

// CORS headers for testing
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    // Initialize application
    $connectorDir = dirname(__DIR__);
    $app = new Application($connectorDir);

    // Get raw JSON input
    $rawInput = file_get_contents('php://input');
    $request = json_decode($rawInput, true);

    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new \RuntimeException('Invalid JSON request');
    }

    // Extract RPC method and params
    $method = $request['method'] ?? '';
    $params = $request['params'] ?? [];
    $jtlrpc = $request['jtlrpc'] ?? '2.0';

    // Validate token (from params or header)
    $token = $params['token'] ?? $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    $token = str_replace('Bearer ', '', $token);

    // Some methods don't require auth
    $publicMethods = ['connector.identify', 'connector.features'];

    if (!in_array($method, $publicMethods) && !$app->validateToken($token)) {
        throw new \RuntimeException('Invalid authentication token', 401);
    }

    // Parse method (e.g., "customer_order.pull" -> controller=customer_order, action=pull)
    $parts = explode('.', $method);
    if (count($parts) !== 2) {
        throw new \RuntimeException('Invalid method format: ' . $method);
    }

    [$controllerName, $action] = $parts;

    // Handle connector methods
    if ($controllerName === 'connector') {
        $response = handleConnectorMethod($app, $action);
    } else {
        // Get controller and execute action
        $controller = $app->getController($controllerName);

        if ($controller === null) {
            throw new \RuntimeException('Unknown controller: ' . $controllerName);
        }

        $response = executeControllerAction($controller, $action, $params);
    }

    // Build RPC response
    $rpcResponse = [
        'jtlrpc' => $jtlrpc,
        'result' => $response,
    ];

    echo json_encode($rpcResponse, JSON_PRETTY_PRINT);

} catch (\Throwable $e) {
    $errorCode = $e->getCode() ?: 500;

    $rpcResponse = [
        'jtlrpc' => '2.0',
        'error' => [
            'code' => $errorCode,
            'message' => $e->getMessage(),
            'data' => [
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ],
        ],
    ];

    http_response_code($errorCode >= 400 && $errorCode < 600 ? $errorCode : 500);
    echo json_encode($rpcResponse, JSON_PRETTY_PRINT);
}

/**
 * Handle connector.* methods
 */
function handleConnectorMethod(Application $app, string $action): array
{
    return match ($action) {
        'identify' => [
            'endpointVersion' => '1.0.0',
            'platformName' => 'Saleor',
            'platformVersion' => '3.20',
            'protocolVersion' => Application::PROTOCOL_VERSION,
            'serverInfo' => [
                'memoryLimit' => (int) ini_get('memory_limit'),
                'executionTime' => (int) ini_get('max_execution_time'),
                'postMaxSize' => ini_get('post_max_size'),
                'uploadMaxFilesize' => ini_get('upload_max_filesize'),
            ],
        ],
        'features' => [
            'entities' => [
                'customer_order' => ['pull' => true, 'push' => false, 'delete' => false],
                'customer' => ['pull' => true, 'push' => false, 'delete' => false],
                'product' => ['pull' => true, 'push' => true, 'delete' => false],
                'category' => ['pull' => true, 'push' => false, 'delete' => false],
                'product_price' => ['pull' => true, 'push' => true, 'delete' => false],
                'product_stock_level' => ['pull' => true, 'push' => true, 'delete' => false],
            ],
            'flags' => [],
        ],
        'finish' => ['status' => 'ok'],
        'clear' => ['status' => 'ok'],
        default => throw new \RuntimeException('Unknown connector action: ' . $action),
    };
}

/**
 * Execute controller action
 */
function executeControllerAction(object $controller, string $action, array $params): mixed
{
    // Build query filter for pull/statistic
    $queryFilter = new \Jtl\Connector\Core\Model\QueryFilter();

    if (isset($params['limit'])) {
        $queryFilter->setLimit((int) $params['limit']);
    }

    return match ($action) {
        'pull' => $controller->pull($queryFilter),
        'push' => $controller->push($params['data'] ?? []),
        'delete' => $controller->delete($params['data'] ?? []),
        'statistic' => ['available' => $controller->statistic($queryFilter)],
        default => throw new \RuntimeException('Unknown action: ' . $action),
    };
}
