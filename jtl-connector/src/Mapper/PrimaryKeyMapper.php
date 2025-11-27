<?php

declare(strict_types=1);

namespace FashionDevil\JtlConnector\Mapper;

use Jtl\Connector\Core\Mapper\PrimaryKeyMapperInterface;

/**
 * Maps between Saleor GraphQL IDs and JTL-Wawi host IDs
 *
 * JTL-Wawi uses integer IDs (host IDs)
 * Saleor uses Base64 encoded GraphQL IDs (endpoint IDs)
 */
class PrimaryKeyMapper implements PrimaryKeyMapperInterface
{
    private string $mappingFile;
    private array $mappings = [];

    public function __construct(string $mappingFile)
    {
        $this->mappingFile = $mappingFile;
        $this->load();
    }

    /**
     * Get Saleor ID (endpoint) from JTL-Wawi ID (host)
     */
    public function getEndpointId(int $type, int $hostId): ?string
    {
        $typeKey = $this->typeToKey($type);
        return $this->mappings[$typeKey]['host_to_endpoint'][$hostId] ?? null;
    }

    /**
     * Get JTL-Wawi ID (host) from Saleor ID (endpoint)
     */
    public function getHostId(int $type, string $endpointId): ?int
    {
        $typeKey = $this->typeToKey($type);
        return $this->mappings[$typeKey]['endpoint_to_host'][$endpointId] ?? null;
    }

    /**
     * Save a mapping between endpoint ID and host ID
     */
    public function save(int $type, string $endpointId, int $hostId): bool
    {
        $typeKey = $this->typeToKey($type);
        if (!isset($this->mappings[$typeKey])) {
            $this->mappings[$typeKey] = [
                'host_to_endpoint' => [],
                'endpoint_to_host' => [],
            ];
        }

        $this->mappings[$typeKey]['host_to_endpoint'][$hostId] = $endpointId;
        $this->mappings[$typeKey]['endpoint_to_host'][$endpointId] = $hostId;

        return $this->persist();
    }

    /**
     * Delete a mapping
     */
    public function delete(int $type, ?string $endpointId = null, ?int $hostId = null): bool
    {
        $typeKey = $this->typeToKey($type);
        if (!isset($this->mappings[$typeKey])) {
            return true;
        }

        if ($endpointId !== null) {
            $hostId = $this->mappings[$typeKey]['endpoint_to_host'][$endpointId] ?? null;
            unset($this->mappings[$typeKey]['endpoint_to_host'][$endpointId]);
            if ($hostId !== null) {
                unset($this->mappings[$typeKey]['host_to_endpoint'][$hostId]);
            }
        }

        if ($hostId !== null) {
            $endpointId = $this->mappings[$typeKey]['host_to_endpoint'][$hostId] ?? null;
            unset($this->mappings[$typeKey]['host_to_endpoint'][$hostId]);
            if ($endpointId !== null) {
                unset($this->mappings[$typeKey]['endpoint_to_host'][$endpointId]);
            }
        }

        return $this->persist();
    }

    /**
     * Clear all mappings for a type
     */
    public function clear(?int $type = null): bool
    {
        if ($type === null) {
            $this->mappings = [];
        } else {
            $typeKey = $this->typeToKey($type);
            unset($this->mappings[$typeKey]);
        }

        return $this->persist();
    }

    /**
     * Convert JTL type ID to string key for storage
     */
    private function typeToKey(int $type): string
    {
        // JTL Entity types (from jtl/connector)
        $types = [
            1 => 'category',
            2 => 'customer',
            4 => 'product',
            8 => 'manufacturer',
            16 => 'customer_order',
            32 => 'delivery_note',
            64 => 'image',
            128 => 'specific',
            256 => 'specific_value',
            512 => 'payment',
        ];
        return $types[$type] ?? 'unknown_' . $type;
    }

    /**
     * Load mappings from file
     */
    private function load(): void
    {
        if (file_exists($this->mappingFile)) {
            $content = file_get_contents($this->mappingFile);
            $this->mappings = json_decode($content, true) ?? [];
        }
    }

    /**
     * Persist mappings to file
     */
    private function persist(): bool
    {
        $dir = dirname($this->mappingFile);
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        return file_put_contents(
            $this->mappingFile,
            json_encode($this->mappings, JSON_PRETTY_PRINT)
        ) !== false;
    }

    /**
     * Get all mappings for debugging
     */
    public function getAllMappings(): array
    {
        return $this->mappings;
    }
}
