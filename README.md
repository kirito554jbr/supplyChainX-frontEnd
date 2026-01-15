# Angular Supply Chain Management System

A modern Angular application for supply chain management with JWT authentication, built with Angular 19.2 and integrates with a Spring Boot backend.

## 🚀 Features

- **Authentication & Authorization** - JWT-based security with route guards
- **Procurement Management** - Suppliers, raw materials, and supply orders
- **Production Management** - Bill of Materials (BOM) and production orders
- **Delivery Management** - Track and manage deliveries
- **Responsive Design** - Built with Tailwind CSS and Bootstrap
- **Modular Architecture** - Feature-based structure for scalability

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) (v9 or higher)
- [Angular CLI](https://angular.io/cli) (v19.2.19)
- Spring Boot backend running on `http://localhost:8080`

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd AngularTest
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   
   Update the backend API URL in `src/core/config/environment.ts`:
   ```typescript
   export const environment = {
     production: false,
     apiUrl: 'http://localhost:8080/api', // Your Spring Boot API URL
     tokenStorageKey: 'supplychain_access_token',
     refreshTokenStorageKey: 'supplychain_refresh_token'
   };
   ```

4. **Start the development server**
   ```bash
   ng serve
   ```

5. **Open your browser**
   
   Navigate to `http://localhost:4200/`

## 🔐 JWT Authentication Setup

This project requires JWT authentication with a Spring Boot backend. 

👉 **[Read the complete JWT Implementation Guide](./JWT_IMPLEMENTATION_GUIDE.md)**

The guide covers:
- Step-by-step implementation instructions
- Authentication service setup
- HTTP interceptor configuration
- Route guards for protected routes
- Login component implementation
- Security best practices
- Troubleshooting tips

## 📁 Project Structure

```
src/
├── api/                          # API endpoint definitions
│   ├── auth.api.ts
│   ├── supplier.api.ts
│   └── ...
├── app/                          # Main application module
│   ├── app.component.ts
│   ├── app.config.ts            # App configuration with interceptors
│   └── app.routes.ts            # Route definitions
├── core/                         # Core functionality
│   ├── auth/
│   │   └── auth.service.ts      # Core auth logic
│   ├── config/
│   │   └── environment.ts       # Environment configuration
│   ├── guards/
│   │   └── auth.guard.ts        # Route protection
│   ├── interceptors/
│   │   └── auth.interceptor.ts  # JWT token injection
│   └── models/                   # Data models
├── features/                     # Feature modules
│   ├── auth/
│   │   └── login/               # Login component
│   ├── procurement/             # Procurement features
│   │   ├── suppliers/
│   │   ├── raw-material/
│   │   └── supply-orders/
│   ├── production/              # Production features
│   │   └── bom/
│   └── delivery/                # Delivery features
└── shared/                       # Shared components & services
    ├── components/
    │   ├── home/
    │   ├── nav-bar/
    │   └── products/
    └── services/                # Shared services
        ├── auth.service.ts
        └── ...
```

## 🎯 Available Scripts

### Development

```bash
# Start development server
ng serve

# Start on custom port
ng serve --port 4300

# Start with open browser
ng serve --open
```

### Building

```bash
# Development build
ng build

# Production build
ng build --configuration production

# Watch mode (auto-rebuild)
ng build --watch --configuration development
```

### Testing

```bash
# Run unit tests
ng test

# Run tests with coverage
ng test --code-coverage

# Run tests in headless mode
ng test --browsers=ChromeHeadless --watch=false
```

### Code Generation

```bash
# Generate a component
ng generate component features/feature-name/component-name

# Generate a service
ng generate service shared/services/service-name

# Generate a guard
ng generate guard core/guards/guard-name

# Generate a pipe
ng generate pipe shared/pipes/pipe-name
```

## 🗺️ Key Routes

- `/` - Home page
- `/login` - Login page
- `/products` - Products list (protected)
- `/procurement` - Procurement dashboard (protected)
  - `/procurement/suppliers` - Suppliers management
  - `/procurement/raw-materials` - Raw materials management
  - `/procurement/supply-orders` - Supply orders management
- `/bom` - Bill of Materials (protected)

## 🔧 Configuration

### Backend API Configuration

Update `src/core/config/environment.ts` with your backend URL:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api',
  tokenStorageKey: 'supplychain_access_token',
  refreshTokenStorageKey: 'supplychain_refresh_token'
};
```

### API Endpoints

API endpoints are defined in `src/api/` directory:
- `auth.api.ts` - Authentication endpoints
- `supplier.api.ts` - Supplier endpoints
- `material.api.ts` - Material endpoints
- `product.api.ts` - Product endpoints
- And more...

## 🎨 Styling

This project uses:
- **Tailwind CSS** - Utility-first CSS framework
- **Bootstrap 5** - UI components and layout
- **Font Awesome** - Icons
- **AOS** - Animate on scroll library

### Tailwind Configuration

Configured in `tailwind.config.js` and `postcss.config.js`

## 🔒 Security Features

- **JWT Authentication** - Token-based authentication
- **HTTP Interceptor** - Automatic token injection
- **Auth Guard** - Route protection
- **Auto Logout** - On token expiration (401/403)
- **Secure Token Storage** - LocalStorage with configurable keys

## 🐛 Troubleshooting

### Common Issues

1. **CORS Error**
   - Ensure Spring Boot backend has CORS configured
   - Check `allowedOrigins` includes `http://localhost:4200`

2. **401 Unauthorized on every request**
   - Verify JWT token format matches backend expectations
   - Check interceptor is properly configured in `app.config.ts`
   - Ensure backend is running and accessible

3. **Module not found errors**
   - Run `npm install` to install all dependencies
   - Clear node_modules and reinstall: `rm -rf node_modules && npm install`

4. **Application won't start**
   - Check Node.js version: `node --version` (should be v18+)
   - Check Angular CLI version: `ng version`
   - Clear Angular cache: `ng cache clean`

### Debug Commands

```bash
# Check versions
ng version
node --version
npm --version

# Clear caches
ng cache clean
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Check for outdated packages
npm outdated
```

## 📚 Documentation

- [JWT Implementation Guide](./JWT_IMPLEMENTATION_GUIDE.md) - Complete guide for JWT setup
- [CRUD Implementation](./CRUD_IMPLEMENTATION.md) - CRUD operations guide
- [Home Page Redesign](./HOME_PAGE_REDESIGN.md) - UI design documentation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🛟 Support

For support and questions:
- Check the [JWT Implementation Guide](./JWT_IMPLEMENTATION_GUIDE.md)
- Review Angular documentation: https://angular.io/docs
- Check Spring Boot documentation: https://spring.io/projects/spring-boot

## 🔗 Resources

- [Angular CLI Documentation](https://angular.io/cli)
- [Angular Router](https://angular.io/guide/router)
- [Angular HttpClient](https://angular.io/guide/http)
- [Tailwind CSS](https://tailwindcss.com/)
- [Bootstrap 5](https://getbootstrap.com/)
- [JWT.io](https://jwt.io/) - JWT debugger

---

**Built with Angular 19.2.19** | **Last Updated: January 2026**
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
# supplyChainX-frontEnd
