
export interface Bom {
  idBOM?: number;
  product_id: number;
  material_id: number;
  quantity: number;
  productName?: string;
  materialName?: string;
}

export interface Product {
  idProduct?: number;
  name: string;
  productionTime: number;
  cost: number;
  stock: number;
  boms?: Bom;
}

export interface ProductResponseDTO{
  idProduct?: number;
  name: string;
  productionTime: number;
  cost: number;
  stock: number;
}


export interface ProductionOrderDTO{
  idProductionOrder?: number;
  product_id: number;
  quantity: number;
  status: StatusProduction;
  startDate: number;
  endDate: number;
}

export enum StatusProduction{
  EN_ATTENTE = 'EN_ATTENTE',
  EN_PRODUCTION = 'EN_PRODUCTION',
  TERMINE = 'TERMINE',
  BLOQUE = 'BLOQUE'
}

export interface ProductionOrderResponseDTO{
  idProductionOrder?: number;
  quantity: number;
  status: StatusProduction;
  startDate: number;
  endDate: number;
  product: ProductResponseDTO;
}


