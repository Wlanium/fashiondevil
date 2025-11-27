<?php

declare(strict_types=1);

namespace FashionDevil\JtlConnector;

use Jtl\Connector\Core\Application\Application as CoreApplication;
use Jtl\Connector\Core\Config\FileConfig;
use FashionDevil\JtlConnector\Mapper\PrimaryKeyMapper;
use FashionDevil\JtlConnector\Controller\CustomerOrderController;
use FashionDevil\JtlConnector\Controller\CustomerController;
use FashionDevil\JtlConnector\Controller\ProductController;

/**
 * Main Application bootstrap for the JTL-Connector endpoint
 */
class Application
{
    public const PROTOCOL_VERSION = 8; // JTL-Connector protocol version

    private string $connectorDir;
    private array $config;
    private SaleorClient $saleorClient;
    private PrimaryKeyMapper $mapper;

    public function __construct(string $connectorDir)
    {
        $this->connectorDir = $connectorDir;
        $this->loadConfig();
        $this->initializeServices();
    }

    /**
     * Load configuration
     */
    private function loadConfig(): void
    {
        $configFile = $this->connectorDir . '/config/config.json';

        if (!file_exists($configFile)) {
            throw new \RuntimeException('Config file not found: ' . $configFile);
        }

        $this->config = json_decode(file_get_contents($configFile), true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new \RuntimeException('Invalid config JSON: ' . json_last_error_msg());
        }
    }

    /**
     * Initialize services
     */
    private function initializeServices(): void
    {
        $this->saleorClient = new SaleorClient(
            $this->config['saleor']['api_url'],
            $this->config['saleor']['api_token'] ?? null
        );

        $this->mapper = new PrimaryKeyMapper(
            $this->connectorDir . '/var/mappings.json'
        );
    }

    /**
     * Get controller for a given RPC object type
     */
    public function getController(string $type): ?object
    {
        return match ($type) {
            'customer_order' => new CustomerOrderController($this->saleorClient, $this->mapper),
            'customer' => new CustomerController($this->saleorClient, $this->mapper),
            'product' => new ProductController($this->saleorClient, $this->mapper),
            default => null,
        };
    }

    /**
     * Get connector identification
     */
    public function getConnector(): Connector
    {
        return new Connector($this->config);
    }

    /**
     * Get config
     */
    public function getConfig(): array
    {
        return $this->config;
    }

    /**
     * Validate authentication token
     */
    public function validateToken(string $token): bool
    {
        return hash_equals($this->config['token'] ?? '', $token);
    }

    /**
     * Get Saleor client
     */
    public function getSaleorClient(): SaleorClient
    {
        return $this->saleorClient;
    }

    /**
     * Get primary key mapper
     */
    public function getMapper(): PrimaryKeyMapper
    {
        return $this->mapper;
    }
}
