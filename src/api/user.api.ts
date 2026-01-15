export const UserApi = {
  BASE: '/users',
  GET_ALL: '',                    // GET /api/users
  GET_BY_ID: '/:id',             // GET /api/users/{id}
  GET_BY_EMAIL: '/email',        // GET /api/users/email?email=
  CREATE: '',                     // POST /api/users (Admin only)
  REGISTER: '/register',         // POST /api/users/register
  UPDATE: '/:id',                // PUT /api/users/{id}
  DELETE: '/:id'                 // DELETE /api/users/{id}
};

