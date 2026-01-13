export const SUPPLY_ORDER_API = {
  BASE: '/api/supply-orders',
  GET_ALL: '/api/supply-orders',
  GET_BY_ID: (id: number) => `/api/supply-orders/${id}`,
  CREATE: '/api/supply-orders',
  UPDATE: (id: number) => `/api/supply-orders/${id}`,
  DELETE: (id: number) => `/api/supply-orders/${id}`
};

