export const RAW_MATERIALS_API = {
  BASE: '/api/rawMaterials',
  GET_ALL: '/api/rawMaterials',
  GET_BY_ID: (id: number) => `/api/rawMaterials/${id}`,
  CREATE: '/api/rawMaterials',
  UPDATE: (id: number) => `/api/rawMaterials/${id}`,
  DELETE: (id: number) => `/api/rawMaterials/${id}`,
  LOW_STOCK: '/api/rawMaterials/filter/low-stock',
  ADD_SUPPLIER: (materialId: number, supplierId: number) => `/api/rawMaterials/${materialId}/suppliers/${supplierId}`,
  REMOVE_SUPPLIER: (materialId: number, supplierId: number) => `/api/rawMaterials/${materialId}/suppliers/${supplierId}`
};

