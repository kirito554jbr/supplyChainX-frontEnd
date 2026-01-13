export const BOM_API = {
  BASE: '/boms',
  GET_ALL: '/boms',
  GET_BY_ID: (id: number) => `/boms/${id}`,
  CREATE: '/boms',
  UPDATE: (id: number) => `/boms/${id}`,
  DELETE: (id: number) => `/boms/${id}`
};

