export interface CustomerDTO{
  idCustomer?: number;
  name: string;
  adress: string;
  city: string;
  orders?: OrderDTO[];
}

export interface OrderDTO{
  customer_id: number;
  product_id: number;
  quantity: number;
  status: StatusOrder;
}

export interface OrderResponseDTO{
  idOrder: number;
  customer_id: number;
  product_id: number;
  customerName: string;
  productName: string;
  quantity: number;
  status: StatusOrder;
}

export enum StatusOrder{
  EN_PREPARATION = "EN_PREPARATION",
  EN_ROUTE = "EN_ROUTE",
  LIVREE = "LIVREE"
}

export interface DeliveryDTO{
  idDelivery: number;
  order_id: number
  vehicle: string;
  driver: string;
  status: StatusDelivery;
  deliveryDate: number;
  cost: number;
}

export enum StatusDelivery {
  PLANIFIEE = "PLANIFIEE",
  EN_COURS = "EN_COURS",
  LIVREE = "LIVREE"
}
