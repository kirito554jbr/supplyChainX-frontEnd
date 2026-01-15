export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api', // Your Spring Boot backend URL
  tokenStorageKey: 'access_token',     // Key for storing JWT in localStorage
  refreshTokenStorageKey: 'refresh_token' // Key for refresh token (optional)
};
