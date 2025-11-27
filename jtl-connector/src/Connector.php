<?php

declare(strict_types=1);

namespace FashionDevil\JtlConnector;

use Jtl\Connector\Core\Connector\ConnectorInterface;
use Jtl\Connector\Core\Model\ConnectorIdentification;
use Jtl\Connector\Core\Model\ConnectorServerInfo;

/**
 * Main Connector class for JTL-Wawi communication
 */
class Connector implements ConnectorInterface
{
    public const CONNECTOR_VERSION = '1.0.0';
    public const PLATFORM_NAME = 'Saleor';
    public const PLATFORM_VERSION = '3.20';
    public const ENDPOINT_VERSION = '1.0.0';

    private SaleorClient $saleorClient;
    private array $config;

    public function __construct(array $config)
    {
        $this->config = $config;
        $this->saleorClient = new SaleorClient(
            $config['saleor']['api_url'],
            $config['saleor']['api_token'] ?? null
        );
    }

    /**
     * Get connector identification for JTL-Wawi
     */
    public function identify(): ConnectorIdentification
    {
        $identification = new ConnectorIdentification();
        $identification->setEndpointVersion(self::ENDPOINT_VERSION);
        $identification->setPlatformName(self::PLATFORM_NAME);
        $identification->setPlatformVersion(self::PLATFORM_VERSION);
        $identification->setProtocolVersion(Application::PROTOCOL_VERSION);

        $serverInfo = new ConnectorServerInfo();
        $serverInfo->setMemoryLimit((int) ini_get('memory_limit'));
        $serverInfo->setExecutionTime((int) ini_get('max_execution_time'));
        $serverInfo->setPostMaxSize($this->parsePhpSize(ini_get('post_max_size')));
        $serverInfo->setUploadMaxFilesize($this->parsePhpSize(ini_get('upload_max_filesize')));

        $identification->setServerInfo($serverInfo);

        return $identification;
    }

    /**
     * Get the Saleor API client
     */
    public function getSaleorClient(): SaleorClient
    {
        return $this->saleorClient;
    }

    /**
     * Get configuration
     */
    public function getConfig(): array
    {
        return $this->config;
    }

    /**
     * Parse PHP size strings like "128M" to bytes
     */
    private function parsePhpSize(string $size): int
    {
        $unit = strtolower(substr($size, -1));
        $value = (int) $size;

        switch ($unit) {
            case 'g':
                $value *= 1024;
                // no break
            case 'm':
                $value *= 1024;
                // no break
            case 'k':
                $value *= 1024;
        }

        return $value;
    }
}
