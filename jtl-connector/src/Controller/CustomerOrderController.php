<?php

declare(strict_types=1);

namespace FashionDevil\JtlConnector\Controller;

use Jtl\Connector\Core\Controller\PullInterface;
use Jtl\Connector\Core\Controller\StatisticsInterface;
use Jtl\Connector\Core\Model\CustomerOrder;
use Jtl\Connector\Core\Model\CustomerOrderItem;
use Jtl\Connector\Core\Model\CustomerOrderBillingAddress;
use Jtl\Connector\Core\Model\CustomerOrderShippingAddress;
use Jtl\Connector\Core\Model\Identity;
use Jtl\Connector\Core\Model\QueryFilter;
use FashionDevil\JtlConnector\SaleorClient;
use FashionDevil\JtlConnector\Mapper\PrimaryKeyMapper;

/**
 * Controller for CustomerOrder (Bestellungen) synchronization
 * Saleor -> JTL-Wawi
 */
class CustomerOrderController implements PullInterface, StatisticsInterface
{
    private SaleorClient $saleorClient;
    private PrimaryKeyMapper $mapper;

    public function __construct(SaleorClient $saleorClient, PrimaryKeyMapper $mapper)
    {
        $this->saleorClient = $saleorClient;
        $this->mapper = $mapper;
    }

    /**
     * Pull orders from Saleor to JTL-Wawi
     */
    public function pull(QueryFilter $queryFilter): array
    {
        $limit = $queryFilter->getLimit() ?? 50;
        $orders = [];

        $response = $this->saleorClient->getOrders($limit);
        $saleorOrders = $response['orders']['edges'] ?? [];

        foreach ($saleorOrders as $edge) {
            $saleorOrder = $edge['node'];
            $orders[] = $this->mapSaleorOrderToJtl($saleorOrder);
        }

        return $orders;
    }

    /**
     * Get statistics for orders
     */
    public function statistic(QueryFilter $queryFilter): int
    {
        // Count unsynced orders
        $response = $this->saleorClient->getOrders(100);
        $edges = $response['orders']['edges'] ?? [];

        $count = 0;
        foreach ($edges as $edge) {
            $saleorId = $edge['node']['id'];
            // Check if already synced
            if (!$this->mapper->getHostId('customer_order', $saleorId)) {
                $count++;
            }
        }

        return $count;
    }

    /**
     * Map Saleor order to JTL CustomerOrder model
     */
    private function mapSaleorOrderToJtl(array $saleorOrder): CustomerOrder
    {
        $order = new CustomerOrder();

        // Identity (Saleor GraphQL ID)
        $saleorId = $saleorOrder['id'];
        $hostId = $this->mapper->getHostId('customer_order', $saleorId);
        $order->setId(new Identity($saleorId, $hostId ?? 0));

        // Order number
        $order->setOrderNumber($saleorOrder['number'] ?? '');

        // Customer reference
        if (isset($saleorOrder['user']['id'])) {
            $customerId = $saleorOrder['user']['id'];
            $customerHostId = $this->mapper->getHostId('customer', $customerId);
            $order->setCustomerId(new Identity($customerId, $customerHostId ?? 0));
        }

        // Dates
        if (isset($saleorOrder['created'])) {
            $order->setCreationDate(new \DateTime($saleorOrder['created']));
        }

        // Email
        $order->setEmail($saleorOrder['userEmail'] ?? $saleorOrder['user']['email'] ?? '');

        // Totals
        $order->setTotalSum($saleorOrder['total']['gross']['amount'] ?? 0.0);
        $order->setTotalSumGross($saleorOrder['total']['gross']['amount'] ?? 0.0);

        // Currency
        $order->setCurrencyIso($saleorOrder['total']['gross']['currency'] ?? 'EUR');

        // Shipping costs
        $order->setShippingMethodName('Standard');
        // Note: JTL expects shipping as order item, handled below

        // Billing Address
        if (isset($saleorOrder['billingAddress'])) {
            $billingAddress = $this->mapBillingAddress($saleorOrder['billingAddress']);
            $order->setBillingAddress($billingAddress);
        }

        // Shipping Address
        if (isset($saleorOrder['shippingAddress'])) {
            $shippingAddress = $this->mapShippingAddress($saleorOrder['shippingAddress']);
            $order->setShippingAddress($shippingAddress);
        }

        // Order Items (Lines)
        $items = [];
        foreach ($saleorOrder['lines'] ?? [] as $line) {
            $items[] = $this->mapOrderItem($line);
        }

        // Add shipping as item if present
        $shippingAmount = $saleorOrder['shippingPrice']['gross']['amount'] ?? 0;
        if ($shippingAmount > 0) {
            $shippingItem = new CustomerOrderItem();
            $shippingItem->setId(new Identity('shipping_' . $saleorId));
            $shippingItem->setName('Versand');
            $shippingItem->setType(CustomerOrderItem::TYPE_SHIPPING);
            $shippingItem->setQuantity(1.0);
            $shippingItem->setPrice($shippingAmount);
            $shippingItem->setPriceGross($shippingAmount);
            $shippingItem->setVat(19.0); // German VAT
            $items[] = $shippingItem;
        }

        $order->setItems($items);

        // Payment status
        $paymentStatus = $saleorOrder['paymentStatus'] ?? '';
        if ($paymentStatus === 'FULLY_CHARGED') {
            $order->setPaymentStatus(CustomerOrder::PAYMENT_STATUS_COMPLETED);
        } elseif ($paymentStatus === 'PENDING') {
            $order->setPaymentStatus(CustomerOrder::PAYMENT_STATUS_PENDING);
        }

        // Order status
        $status = $saleorOrder['status'] ?? '';
        if ($status === 'FULFILLED') {
            $order->setStatus(CustomerOrder::STATUS_SHIPPED);
        } elseif ($status === 'CANCELED') {
            $order->setStatus(CustomerOrder::STATUS_CANCELLED);
        } else {
            $order->setStatus(CustomerOrder::STATUS_NEW);
        }

        return $order;
    }

    /**
     * Map billing address
     */
    private function mapBillingAddress(array $address): CustomerOrderBillingAddress
    {
        $billingAddress = new CustomerOrderBillingAddress();
        $billingAddress->setFirstName($address['firstName'] ?? '');
        $billingAddress->setLastName($address['lastName'] ?? '');
        $billingAddress->setCompany($address['companyName'] ?? '');
        $billingAddress->setStreet($address['streetAddress1'] ?? '');
        $billingAddress->setExtraAddressLine($address['streetAddress2'] ?? '');
        $billingAddress->setCity($address['city'] ?? '');
        $billingAddress->setZipCode($address['postalCode'] ?? '');
        $billingAddress->setCountryIso($address['country']['code'] ?? 'DE');
        $billingAddress->setPhone($address['phone'] ?? '');

        return $billingAddress;
    }

    /**
     * Map shipping address
     */
    private function mapShippingAddress(array $address): CustomerOrderShippingAddress
    {
        $shippingAddress = new CustomerOrderShippingAddress();
        $shippingAddress->setFirstName($address['firstName'] ?? '');
        $shippingAddress->setLastName($address['lastName'] ?? '');
        $shippingAddress->setCompany($address['companyName'] ?? '');
        $shippingAddress->setStreet($address['streetAddress1'] ?? '');
        $shippingAddress->setExtraAddressLine($address['streetAddress2'] ?? '');
        $shippingAddress->setCity($address['city'] ?? '');
        $shippingAddress->setZipCode($address['postalCode'] ?? '');
        $shippingAddress->setCountryIso($address['country']['code'] ?? 'DE');
        $shippingAddress->setPhone($address['phone'] ?? '');

        return $shippingAddress;
    }

    /**
     * Map order line item
     */
    private function mapOrderItem(array $line): CustomerOrderItem
    {
        $item = new CustomerOrderItem();

        $item->setId(new Identity($line['id']));
        $item->setName($line['productName'] . ' - ' . ($line['variantName'] ?? ''));
        $item->setSku($line['productSku'] ?? '');
        $item->setQuantity((float) ($line['quantity'] ?? 1));
        $item->setPrice($line['unitPrice']['gross']['amount'] ?? 0.0);
        $item->setPriceGross($line['unitPrice']['gross']['amount'] ?? 0.0);
        $item->setVat(19.0); // German VAT - could calculate from net/gross

        $item->setType(CustomerOrderItem::TYPE_PRODUCT);

        return $item;
    }
}
