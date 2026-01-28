export const CUSTOMERS_API = {
  BASE: '/customers',
  GET_ALL: '/customers',
  GET_BY_ID: (id: number) => `/customers/${id}`,
  CREATE: '/customers',
  UPDATE: (id: number) => `/customers/${id}`,
  DELETE: (id: number) => `/customers/${id}`
};

