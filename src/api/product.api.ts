export const PRODUCTS_API = {
  BASE: '/products',
  GET_ALL: '/products',
  GET_BY_ID: (id: number) => `/products/${id}`,
  CREATE: '/api/products',
  UPDATE: (id: number) => `/products/${id}`,
  DELETE: (id: number) => `/products/${id}`,
  SEARCH: (name: string) => `/products/search?name=${encodeURIComponent(name)}`
};

