import { gql } from '@apollo/client';

export const GET_PRODUCTS = gql`
  query GetProducts($first: Int!, $channel: String!) {
    products(first: $first, channel: $channel) {
      edges {
        node {
          id
          name
          slug
          description
          pricing {
            priceRange {
              start {
                gross {
                  amount
                  currency
                }
              }
            }
          }
          category {
            id
            name
            slug
          }
          thumbnail {
            url
            alt
          }
          media {
            url
            alt
          }
          metadata {
            key
            value
          }
        }
      }
    }
  }
`;

export const GET_PRODUCT_BY_SLUG = gql`
  query GetProductBySlug($slug: String!, $channel: String!) {
    product(slug: $slug, channel: $channel) {
      id
      name
      slug
      description
      pricing {
        priceRange {
          start {
            gross {
              amount
              currency
            }
          }
        }
      }
      category {
        id
        name
        slug
      }
      thumbnail {
        url
        alt
      }
      media {
        url
        alt
      }
      metadata {
        key
        value
      }
      variants {
        id
        name
        pricing {
          price {
            gross {
              amount
              currency
            }
          }
        }
        attributes {
          attribute {
            name
            slug
          }
          values {
            name
            slug
          }
        }
      }
    }
  }
`;

export const GET_CATEGORIES = gql`
  query GetCategories($first: Int!) {
    categories(first: $first) {
      edges {
        node {
          id
          name
          slug
          description
          backgroundImage {
            url
            alt
          }
        }
      }
    }
  }
`;

export const CREATE_CHECKOUT = gql`
  mutation CreateCheckout($channel: String!, $lines: [CheckoutLineInput!]!) {
    checkoutCreate(input: { channel: $channel, lines: $lines }) {
      checkout {
        id
        token
        totalPrice {
          gross {
            amount
            currency
          }
        }
        subtotalPrice {
          gross {
            amount
            currency
          }
        }
        shippingPrice {
          gross {
            amount
            currency
          }
        }
        lines {
          id
          quantity
          totalPrice {
            gross {
              amount
              currency
            }
          }
          variant {
            id
            name
            pricing {
              price {
                gross {
                  amount
                  currency
                }
              }
            }
            product {
              name
              slug
              thumbnail {
                url
              }
            }
          }
        }
      }
      errors {
        field
        message
      }
    }
  }
`;

// Fragment fuer Checkout-Daten
const CHECKOUT_FRAGMENT = gql`
  fragment CheckoutFields on Checkout {
    id
    token
    totalPrice {
      gross {
        amount
        currency
      }
    }
    subtotalPrice {
      gross {
        amount
        currency
      }
    }
    shippingPrice {
      gross {
        amount
        currency
      }
    }
    lines {
      id
      quantity
      totalPrice {
        gross {
          amount
          currency
        }
      }
      variant {
        id
        name
        pricing {
          price {
            gross {
              amount
              currency
            }
          }
        }
        product {
          name
          slug
          thumbnail {
            url
          }
        }
      }
    }
  }
`;

export const ADD_TO_CHECKOUT = gql`
  ${CHECKOUT_FRAGMENT}
  mutation AddToCheckout($checkoutId: ID!, $lines: [CheckoutLineInput!]!) {
    checkoutLinesAdd(id: $checkoutId, lines: $lines) {
      checkout {
        ...CheckoutFields
      }
      errors {
        field
        message
      }
    }
  }
`;

export const UPDATE_CHECKOUT_LINE = gql`
  ${CHECKOUT_FRAGMENT}
  mutation UpdateCheckoutLine($checkoutId: ID!, $lines: [CheckoutLineUpdateInput!]!) {
    checkoutLinesUpdate(id: $checkoutId, lines: $lines) {
      checkout {
        ...CheckoutFields
      }
      errors {
        field
        message
      }
    }
  }
`;

export const REMOVE_CHECKOUT_LINE = gql`
  ${CHECKOUT_FRAGMENT}
  mutation RemoveCheckoutLine($checkoutId: ID!, $lineIds: [ID!]!) {
    checkoutLinesDelete(id: $checkoutId, linesIds: $lineIds) {
      checkout {
        ...CheckoutFields
      }
      errors {
        field
        message
      }
    }
  }
`;

export const GET_CHECKOUT = gql`
  ${CHECKOUT_FRAGMENT}
  query GetCheckout($id: ID!) {
    checkout(id: $id) {
      ...CheckoutFields
    }
  }
`;

// Checkout Shipping Address Update
export const CHECKOUT_SHIPPING_ADDRESS_UPDATE = gql`
  ${CHECKOUT_FRAGMENT}
  mutation CheckoutShippingAddressUpdate($checkoutId: ID!, $shippingAddress: AddressInput!) {
    checkoutShippingAddressUpdate(id: $checkoutId, shippingAddress: $shippingAddress) {
      checkout {
        ...CheckoutFields
        shippingMethods {
          id
          name
          price {
            amount
            currency
          }
        }
        availablePaymentGateways {
          id
          name
          config {
            field
            value
          }
        }
      }
      errors {
        field
        message
        code
      }
    }
  }
`;

// Checkout Billing Address Update
export const CHECKOUT_BILLING_ADDRESS_UPDATE = gql`
  ${CHECKOUT_FRAGMENT}
  mutation CheckoutBillingAddressUpdate($checkoutId: ID!, $billingAddress: AddressInput!) {
    checkoutBillingAddressUpdate(id: $checkoutId, billingAddress: $billingAddress) {
      checkout {
        ...CheckoutFields
      }
      errors {
        field
        message
        code
      }
    }
  }
`;

// Checkout Email Update
export const CHECKOUT_EMAIL_UPDATE = gql`
  ${CHECKOUT_FRAGMENT}
  mutation CheckoutEmailUpdate($checkoutId: ID!, $email: String!) {
    checkoutEmailUpdate(id: $checkoutId, email: $email) {
      checkout {
        ...CheckoutFields
        email
      }
      errors {
        field
        message
        code
      }
    }
  }
`;

// Checkout Delivery Method Update
export const CHECKOUT_DELIVERY_METHOD_UPDATE = gql`
  ${CHECKOUT_FRAGMENT}
  mutation CheckoutDeliveryMethodUpdate($checkoutId: ID!, $deliveryMethodId: ID!) {
    checkoutDeliveryMethodUpdate(id: $checkoutId, deliveryMethodId: $deliveryMethodId) {
      checkout {
        ...CheckoutFields
      }
      errors {
        field
        message
        code
      }
    }
  }
`;

// Checkout Complete - creates the Order
export const CHECKOUT_COMPLETE = gql`
  mutation CheckoutComplete($checkoutId: ID!) {
    checkoutComplete(id: $checkoutId) {
      order {
        id
        number
        status
        total {
          gross {
            amount
            currency
          }
        }
      }
      confirmationNeeded
      confirmationData
      errors {
        field
        message
        code
      }
    }
  }
`;

// Get available shipping methods for checkout
export const GET_CHECKOUT_SHIPPING_METHODS = gql`
  query GetCheckoutShippingMethods($checkoutId: ID!) {
    checkout(id: $checkoutId) {
      id
      shippingMethods {
        id
        name
        price {
          amount
          currency
        }
      }
      availablePaymentGateways {
        id
        name
        currencies
      }
    }
  }
`;

// Transaction Initialize - starts payment process with gateway
export const TRANSACTION_INITIALIZE = gql`
  mutation TransactionInitialize(
    $checkoutId: ID!
    $paymentGateway: PaymentGatewayToInitialize!
  ) {
    transactionInitialize(
      id: $checkoutId
      paymentGateway: $paymentGateway
    ) {
      transaction {
        id
        status
        type
        reference
        authorizedAmount {
          amount
          currency
        }
        chargedAmount {
          amount
          currency
        }
      }
      transactionEvent {
        id
        status
        name
        reference
        message
        externalUrl
      }
      data
      errors {
        field
        message
        code
      }
    }
  }
`;

// Transaction Process - processes payment after customer action
export const TRANSACTION_PROCESS = gql`
  mutation TransactionProcess(
    $transactionId: ID!
    $data: JSON
  ) {
    transactionProcess(
      id: $transactionId
      data: $data
    ) {
      transaction {
        id
        status
        chargedAmount {
          amount
          currency
        }
      }
      transactionEvent {
        id
        status
        message
      }
      data
      errors {
        field
        message
        code
      }
    }
  }
`;
