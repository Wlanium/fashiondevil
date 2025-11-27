<?php

declare(strict_types=1);

namespace FashionDevil\JtlConnector;

use GuzzleHttp\Client;
use GuzzleHttp\Exception\GuzzleException;

/**
 * Saleor GraphQL API Client
 */
class SaleorClient
{
    private Client $httpClient;
    private string $apiUrl;
    private ?string $apiToken;

    public function __construct(string $apiUrl, ?string $apiToken = null)
    {
        $this->apiUrl = $apiUrl;
        $this->apiToken = $apiToken;
        $this->httpClient = new Client([
            'timeout' => 30,
            'headers' => [
                'Content-Type' => 'application/json',
            ],
        ]);
    }

    /**
     * Execute GraphQL query
     */
    public function query(string $query, array $variables = []): array
    {
        $headers = ['Content-Type' => 'application/json'];

        if ($this->apiToken) {
            $headers['Authorization'] = 'Bearer ' . $this->apiToken;
        }

        try {
            $response = $this->httpClient->post($this->apiUrl, [
                'headers' => $headers,
                'json' => [
                    'query' => $query,
                    'variables' => $variables,
                ],
            ]);

            $data = json_decode($response->getBody()->getContents(), true);

            if (isset($data['errors'])) {
                throw new \RuntimeException('GraphQL Error: ' . json_encode($data['errors']));
            }

            return $data['data'] ?? [];
        } catch (GuzzleException $e) {
            throw new \RuntimeException('Saleor API Error: ' . $e->getMessage());
        }
    }

    /**
     * Get orders from Saleor
     */
    public function getOrders(int $first = 50, ?string $after = null, ?string $status = null): array
    {
        $query = <<<'GRAPHQL'
        query GetOrders($first: Int!, $after: String, $filter: OrderFilterInput) {
            orders(first: $first, after: $after, filter: $filter) {
                pageInfo {
                    hasNextPage
                    endCursor
                }
                edges {
                    node {
                        id
                        number
                        created
                        status
                        paymentStatus
                        total {
                            gross { amount currency }
                            net { amount currency }
                            tax { amount currency }
                        }
                        shippingPrice {
                            gross { amount currency }
                        }
                        billingAddress {
                            firstName
                            lastName
                            companyName
                            streetAddress1
                            streetAddress2
                            city
                            postalCode
                            country { code }
                            phone
                        }
                        shippingAddress {
                            firstName
                            lastName
                            companyName
                            streetAddress1
                            streetAddress2
                            city
                            postalCode
                            country { code }
                            phone
                        }
                        user {
                            id
                            email
                            firstName
                            lastName
                        }
                        userEmail
                        lines {
                            id
                            productName
                            variantName
                            productSku
                            quantity
                            unitPrice {
                                gross { amount currency }
                                net { amount currency }
                            }
                            totalPrice {
                                gross { amount currency }
                            }
                        }
                    }
                }
            }
        }
        GRAPHQL;

        $variables = [
            'first' => $first,
            'after' => $after,
        ];

        if ($status) {
            $variables['filter'] = ['status' => $status];
        }

        return $this->query($query, $variables);
    }

    /**
     * Get customers from Saleor
     */
    public function getCustomers(int $first = 50, ?string $after = null): array
    {
        $query = <<<'GRAPHQL'
        query GetCustomers($first: Int!, $after: String) {
            customers(first: $first, after: $after) {
                pageInfo {
                    hasNextPage
                    endCursor
                }
                edges {
                    node {
                        id
                        email
                        firstName
                        lastName
                        isActive
                        dateJoined
                        defaultBillingAddress {
                            firstName
                            lastName
                            companyName
                            streetAddress1
                            streetAddress2
                            city
                            postalCode
                            country { code }
                            phone
                        }
                        defaultShippingAddress {
                            firstName
                            lastName
                            companyName
                            streetAddress1
                            streetAddress2
                            city
                            postalCode
                            country { code }
                            phone
                        }
                    }
                }
            }
        }
        GRAPHQL;

        return $this->query($query, [
            'first' => $first,
            'after' => $after,
        ]);
    }

    /**
     * Get products from Saleor
     */
    public function getProducts(int $first = 50, ?string $after = null): array
    {
        $query = <<<'GRAPHQL'
        query GetProducts($first: Int!, $after: String, $channel: String!) {
            products(first: $first, after: $after, channel: $channel) {
                pageInfo {
                    hasNextPage
                    endCursor
                }
                edges {
                    node {
                        id
                        name
                        slug
                        description
                        category { id name }
                        productType { id name }
                        variants {
                            id
                            name
                            sku
                            pricing(address: {country: DE}) {
                                price {
                                    gross { amount currency }
                                    net { amount currency }
                                }
                            }
                            stocks {
                                quantity
                                warehouse { id name }
                            }
                        }
                        thumbnail { url }
                        media { url type }
                    }
                }
            }
        }
        GRAPHQL;

        return $this->query($query, [
            'first' => $first,
            'after' => $after,
            'channel' => 'default-channel',
        ]);
    }

    /**
     * Update order status (e.g., add tracking)
     */
    public function updateOrderTracking(string $orderId, string $trackingNumber): array
    {
        $query = <<<'GRAPHQL'
        mutation UpdateFulfillment($order: ID!, $input: OrderFulfillInput!) {
            orderFulfill(order: $order, input: $input) {
                fulfillments {
                    id
                    trackingNumber
                }
                errors {
                    field
                    message
                }
            }
        }
        GRAPHQL;

        return $this->query($query, [
            'order' => $orderId,
            'input' => [
                'trackingNumber' => $trackingNumber,
                'notifyCustomer' => true,
            ],
        ]);
    }

    /**
     * Create or update product in Saleor
     */
    public function createProduct(array $productData): array
    {
        // This would need proper implementation based on Saleor's productCreate mutation
        $query = <<<'GRAPHQL'
        mutation CreateProduct($input: ProductCreateInput!) {
            productCreate(input: $input) {
                product {
                    id
                    name
                    slug
                }
                errors {
                    field
                    message
                }
            }
        }
        GRAPHQL;

        return $this->query($query, ['input' => $productData]);
    }

    /**
     * Update product variant price
     */
    public function updateVariantPrice(string $variantId, float $price, string $currency = 'EUR'): array
    {
        $query = <<<'GRAPHQL'
        mutation UpdateVariantPrice($id: ID!, $input: ProductVariantInput!) {
            productVariantUpdate(id: $id, input: $input) {
                productVariant {
                    id
                    name
                }
                errors {
                    field
                    message
                }
            }
        }
        GRAPHQL;

        return $this->query($query, [
            'id' => $variantId,
            'input' => [
                'price' => $price,
            ],
        ]);
    }

    /**
     * Update stock quantity
     */
    public function updateStock(string $variantId, string $warehouseId, int $quantity): array
    {
        $query = <<<'GRAPHQL'
        mutation UpdateStock($input: StockInput!) {
            stockCreate(input: $input) {
                stock {
                    id
                    quantity
                }
                errors {
                    field
                    message
                }
            }
        }
        GRAPHQL;

        return $this->query($query, [
            'input' => [
                'variant' => $variantId,
                'warehouse' => $warehouseId,
                'quantity' => $quantity,
            ],
        ]);
    }
}
