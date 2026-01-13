

export interface Supplier{
  idSupplier?: number; // Optional for new suppliers
  name: string;
  contact: string;
  rating: number;
  leadTime: number;
}

export interface RawMaterial {
  idRawMaterial?: number; // Optional for new materials
  name: string;
  stock: number;
  minStock: number;
  unit: string;
  suppliers?: string[]; // List of supplier names
}

// Supply Order Models
export enum StatusSupply {
  EN_ATTENTE = 'EN_ATTENTE',
  EN_COURS = 'EN_COURS',
  RECUE = 'RECUE'
}

// SupplyOrderDTO - Used by GET /api/supply-orders/{id} and PUT
export interface SupplyOrderDTO {
  id_order: number;
  order_date: string;
  status: string;
  supplier: SupplierInfo;
  rawMaterials: RawMaterialInfo[];
}

// SupplyOrderResponse - Used by GET /api/supply-orders (list) and POST/PATCH responses
export interface SupplyOrderResponse {
  id_order: number;
  order_date: string;
  status: string;
  supplier: SupplierInfo;
  rawMaterials: RawMaterialInfo[];
}

export interface SupplyOrderRequest {
  date: string; // LocalDate as ISO string
  supplierId: number;
  rawMaterials: RawMaterialQuantity[];
}


export interface SupplierInfo {
  supplierId: number;
  name: string;
  contact: string;
}

export interface RawMaterialInfo {
  idMaterial: number;
  name: string;
  quantity: number;
}

export interface RawMaterialQuantity {
  rawMaterialId: number;
  quantity: number;
}


