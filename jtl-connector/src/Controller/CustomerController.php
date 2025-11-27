<?php

declare(strict_types=1);

namespace FashionDevil\JtlConnector\Controller;

use Jtl\Connector\Core\Controller\PullInterface;
use Jtl\Connector\Core\Controller\StatisticsInterface;
use Jtl\Connector\Core\Model\Customer;
use Jtl\Connector\Core\Model\Identity;
use Jtl\Connector\Core\Model\QueryFilter;
use FashionDevil\JtlConnector\SaleorClient;
use FashionDevil\JtlConnector\Mapper\PrimaryKeyMapper;

/**
 * Controller for Customer synchronization
 * Saleor -> JTL-Wawi
 */
class CustomerController implements PullInterface, StatisticsInterface
{
    private SaleorClient $saleorClient;
    private PrimaryKeyMapper $mapper;

    public function __construct(SaleorClient $saleorClient, PrimaryKeyMapper $mapper)
    {
        $this->saleorClient = $saleorClient;
        $this->mapper = $mapper;
    }

    /**
     * Pull customers from Saleor to JTL-Wawi
     */
    public function pull(QueryFilter $queryFilter): array
    {
        $limit = $queryFilter->getLimit() ?? 50;
        $customers = [];

        $response = $this->saleorClient->getCustomers($limit);
        $saleorCustomers = $response['customers']['edges'] ?? [];

        foreach ($saleorCustomers as $edge) {
            $saleorCustomer = $edge['node'];
            $customers[] = $this->mapSaleorCustomerToJtl($saleorCustomer);
        }

        return $customers;
    }

    /**
     * Get statistics for customers
     */
    public function statistic(QueryFilter $queryFilter): int
    {
        $response = $this->saleorClient->getCustomers(100);
        $edges = $response['customers']['edges'] ?? [];

        $count = 0;
        foreach ($edges as $edge) {
            $saleorId = $edge['node']['id'];
            if (!$this->mapper->getHostId('customer', $saleorId)) {
                $count++;
            }
        }

        return $count;
    }

    /**
     * Map Saleor customer to JTL Customer model
     */
    private function mapSaleorCustomerToJtl(array $saleorCustomer): Customer
    {
        $customer = new Customer();

        // Identity
        $saleorId = $saleorCustomer['id'];
        $hostId = $this->mapper->getHostId('customer', $saleorId);
        $customer->setId(new Identity($saleorId, $hostId ?? 0));

        // Basic info
        $customer->setCustomerNumber($saleorId); // Use Saleor ID as customer number
        $customer->setEmail($saleorCustomer['email'] ?? '');
        $customer->setFirstName($saleorCustomer['firstName'] ?? '');
        $customer->setLastName($saleorCustomer['lastName'] ?? '');
        $customer->setIsActive($saleorCustomer['isActive'] ?? true);

        // Registration date
        if (isset($saleorCustomer['dateJoined'])) {
            $customer->setCreationDate(new \DateTime($saleorCustomer['dateJoined']));
        }

        // Billing address
        if (isset($saleorCustomer['defaultBillingAddress'])) {
            $addr = $saleorCustomer['defaultBillingAddress'];
            $customer->setStreet($addr['streetAddress1'] ?? '');
            $customer->setExtraAddressLine($addr['streetAddress2'] ?? '');
            $customer->setCity($addr['city'] ?? '');
            $customer->setZipCode($addr['postalCode'] ?? '');
            $customer->setCountryIso($addr['country']['code'] ?? 'DE');
            $customer->setPhone($addr['phone'] ?? '');
            $customer->setCompany($addr['companyName'] ?? '');
        }

        // Customer group (default)
        $customer->setCustomerGroupId(new Identity('default', 1));

        // Language
        $customer->setLanguageIso('de');

        return $customer;
    }
}
