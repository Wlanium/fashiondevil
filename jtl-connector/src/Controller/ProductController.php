<?php

declare(strict_types=1);

namespace FashionDevil\JtlConnector\Controller;

use Jtl\Connector\Core\Controller\PushInterface;
use Jtl\Connector\Core\Controller\PullInterface;
use Jtl\Connector\Core\Controller\StatisticsInterface;
use Jtl\Connector\Core\Model\Product;
use Jtl\Connector\Core\Model\ProductPrice;
use Jtl\Connector\Core\Model\ProductPriceItem;
use Jtl\Connector\Core\Model\ProductStockLevel;
use Jtl\Connector\Core\Model\Identity;
use Jtl\Connector\Core\Model\QueryFilter;
use FashionDevil\JtlConnector\SaleorClient;
use FashionDevil\JtlConnector\Mapper\PrimaryKeyMapper;

/**
 * Controller for Product synchronization
 * Wawi -> Saleor (push) and Saleor -> Wawi (pull)
 */
class ProductController implements PushInterface, PullInterface, StatisticsInterface
{
    private SaleorClient $saleorClient;
    private PrimaryKeyMapper $mapper;

    public function __construct(SaleorClient $saleorClient, PrimaryKeyMapper $mapper)
    {
        $this->saleorClient = $saleorClient;
        $this->mapper = $mapper;
    }

    /**
     * Push products from JTL-Wawi to Saleor
     * This is the main sync direction for product master data
     */
    public function push(array $products): array
    {
        $result = [];

        foreach ($products as $product) {
            /** @var Product $product */
            try {
                $saleorProduct = $this->mapJtlProductToSaleor($product);

                // Check if product exists in Saleor (by SKU)
                $existingId = $this->mapper->getEndpointId('product', $product->getId()->getHost());

                if ($existingId) {
                    // Update existing product
                    // TODO: Implement productUpdate mutation
                    $result[] = $product;
                } else {
                    // Create new product
                    $response = $this->saleorClient->createProduct($saleorProduct);

                    if (isset($response['productCreate']['product']['id'])) {
                        $saleorId = $response['productCreate']['product']['id'];
                        $this->mapper->save('product', $saleorId, $product->getId()->getHost());

                        // Update identity with Saleor ID
                        $product->getId()->setEndpoint($saleorId);
                    }

                    $result[] = $product;
                }
            } catch (\Exception $e) {
                // Log error but continue with other products
                error_log('Product push error: ' . $e->getMessage());
                $result[] = $product;
            }
        }

        return $result;
    }

    /**
     * Pull products from Saleor to JTL-Wawi
     * Useful for initial sync or verification
     */
    public function pull(QueryFilter $queryFilter): array
    {
        $limit = $queryFilter->getLimit() ?? 50;
        $products = [];

        $response = $this->saleorClient->getProducts($limit);
        $saleorProducts = $response['products']['edges'] ?? [];

        foreach ($saleorProducts as $edge) {
            $saleorProduct = $edge['node'];
            $products[] = $this->mapSaleorProductToJtl($saleorProduct);
        }

        return $products;
    }

    /**
     * Get statistics for products
     */
    public function statistic(QueryFilter $queryFilter): int
    {
        $response = $this->saleorClient->getProducts(100);
        return count($response['products']['edges'] ?? []);
    }

    /**
     * Map JTL Product to Saleor format for push
     */
    private function mapJtlProductToSaleor(Product $product): array
    {
        return [
            'name' => $product->getName(),
            'slug' => $this->generateSlug($product->getName()),
            'description' => json_encode(['blocks' => [['type' => 'paragraph', 'data' => ['text' => $product->getDescription()]]]]),
            'productType' => 'UHJvZHVjdFR5cGU6MQ==', // Default product type - should be configurable
            'category' => $product->getCategoryId() ? $this->mapper->getEndpointId('category', $product->getCategoryId()->getHost()) : null,
            'sku' => $product->getSku(),
        ];
    }

    /**
     * Map Saleor product to JTL Product model
     */
    private function mapSaleorProductToJtl(array $saleorProduct): Product
    {
        $product = new Product();

        // Identity
        $saleorId = $saleorProduct['id'];
        $hostId = $this->mapper->getHostId('product', $saleorId);
        $product->setId(new Identity($saleorId, $hostId ?? 0));

        // Basic info
        $product->setName($saleorProduct['name'] ?? '');

        // Get first variant for SKU and price
        $variants = $saleorProduct['variants'] ?? [];
        if (!empty($variants)) {
            $firstVariant = $variants[0];
            $product->setSku($firstVariant['sku'] ?? '');

            // Price
            $price = new ProductPrice();
            $price->setId(new Identity($saleorId . '_price'));
            $price->setProductId($product->getId());
            $price->setCustomerGroupId(new Identity('default', 1));

            $priceItem = new ProductPriceItem();
            $priceItem->setNetPrice($firstVariant['pricing']['price']['net']['amount'] ?? 0.0);
            $priceItem->setQuantity(1);
            $price->addItem($priceItem);

            $product->addPrice($price);

            // Stock
            foreach ($firstVariant['stocks'] ?? [] as $stock) {
                $stockLevel = new ProductStockLevel();
                $stockLevel->setProductId($product->getId());
                $stockLevel->setStockLevel((float) ($stock['quantity'] ?? 0));
                $product->setStockLevel($stockLevel);
                break; // Only first stock for now
            }
        }

        // Category
        if (isset($saleorProduct['category']['id'])) {
            $categoryId = $saleorProduct['category']['id'];
            $categoryHostId = $this->mapper->getHostId('category', $categoryId);
            $product->setCategoryId(new Identity($categoryId, $categoryHostId ?? 0));
        }

        // Images
        if (isset($saleorProduct['thumbnail']['url'])) {
            // TODO: Add image handling
        }

        return $product;
    }

    /**
     * Generate URL slug from product name
     */
    private function generateSlug(string $name): string
    {
        $slug = strtolower($name);
        $slug = preg_replace('/[^a-z0-9]+/', '-', $slug);
        $slug = trim($slug, '-');
        return $slug;
    }
}
