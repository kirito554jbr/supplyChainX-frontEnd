# Product Management Integration Guide

## Overview
This guide documents the Angular frontend integration with the Spring Boot Product Controller.

## Backend API Endpoints

The following endpoints are available in the Spring Boot backend:

### Product Controller (`/api/products`)

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/api/products` | Get all products | - | `List<ProductDTO>` |
| GET | `/api/products/{id}` | Get product by ID | - | `ProductDTO` |
| POST | `/api/products` | Create new product | `ProductDTO` | `ProductResponseDTO` |
| PUT | `/api/products/{id}` | Update product | `ProductDTO` | `ProductResponseDTO` |
| DELETE | `/api/products/{id}` | Delete product | - | `"success"` |
| GET | `/api/products/search?name={name}` | Search products by name | - | `List<ProductResponseDTO>` |

## Frontend Implementation

### 1. API Configuration (`src/api/product.api.ts`)

```typescript
export const PRODUCTS_API = {
  BASE: '/api/products',
  GET_ALL: '/api/products',
  GET_BY_ID: (id: number) => `/api/products/${id}`,
  CREATE: '/api/products',
  UPDATE: (id: number) => `/api/products/${id}`,
  DELETE: (id: number) => `/api/products/${id}`,
  SEARCH: (name: string) => `/api/products/search?name=${encodeURIComponent(name)}`
};
```

### 2. Data Models (`src/core/models/production.module.ts`)

```typescript
// BOM Interface
export interface Bom {
  idBOM?: number;
  product_id: number;
  material_id: number;
  quantity: number;
  productName?: string;
  materialName?: string;
}

// Product DTO (for create/update)
export interface ProductDTO {
  idProduct?: number;
  name: string;
  productionTime: number;
  cost: number;
  stock: number;
  boms?: Bom[];
}

// Product Response DTO
export interface ProductResponseDTO {
  idProduct?: number;
  name: string;
  productionTime: number;
  cost: number;
  stock: number;
}
```

### 3. Product Service (`src/shared/components/services/product.service.ts`)

The service provides the following methods:

- `getAllProducts()`: Observable<ProductDTO[]>
- `getProductById(id)`: Observable<ProductDTO>
- `createProduct(product)`: Observable<ProductResponseDTO>
- `updateProduct(id, product)`: Observable<ProductResponseDTO>
- `deleteProduct(id)`: Observable<string>
- `searchProducts(name)`: Observable<ProductResponseDTO[]>

### 4. Product Component (`src/shared/components/products/`)

#### Features:
- **View Products**: Display all products in a table
- **Search**: Search products by name
- **Create**: Add new products via modal form
- **Edit**: Update existing products
- **Delete**: Remove products with confirmation
- **Validation**: Form validation for product fields
- **Error Handling**: User-friendly error messages
- **Loading States**: Loading spinner during API calls

#### Component Properties:
```typescript
products: ProductDTO[]           // All products
filteredProducts: ProductDTO[]   // Filtered/searched products
isLoading: boolean              // Loading state
errorMessage: string            // Error messages
successMessage: string          // Success messages
showModal: boolean              // Modal visibility
isEditMode: boolean             // Create vs Edit mode
currentProduct: ProductDTO      // Product being edited
searchTerm: string              // Search term
```

#### Component Methods:
- `loadProducts()`: Load all products from API
- `searchProducts()`: Search products by name
- `clearSearch()`: Reset search filter
- `openCreateModal()`: Open modal for new product
- `openEditModal(product)`: Open modal to edit product
- `closeModal()`: Close the modal
- `saveProduct()`: Create or update product
- `deleteProduct(product)`: Delete product with confirmation

## Routes Configuration

The products page is accessible at `/products` and requires authentication with one of the following roles:
- ADMIN
- CHEF_PRODUCTION
- SUPERVISEUR_PRODUCTION
- PLANIFICATEUR

```typescript
{
  path: 'products',
  component: ProductsComponent,
  canActivate: [roleGuard([
    Role.ADMIN,
    Role.CHEF_PRODUCTION,
    Role.SUPERVISEUR_PRODUCTION,
    Role.PLANIFICATEUR
  ])]
}
```

## UI Features

### Main View
- **Header**: Title and description
- **Alert Messages**: Success and error notifications
- **Search Bar**: Real-time product search
- **Action Buttons**: Search and Add Product
- **Products Table**: Displays all product information
  - ID
  - Product Name
  - Production Time (hours)
  - Cost (formatted as currency)
  - Stock (color-coded: red for low stock < 10, green otherwise)
  - Actions (Edit, Delete)

### Modal Form
- **Product Name** (required, text)
- **Production Time** (required, number, hours)
- **Cost** (required, number, decimal)
- **Stock Quantity** (required, integer)
- **Actions**: Create/Update, Cancel

### Styling
- Dark theme with gray color scheme
- Indigo accent color
- Responsive design (mobile-friendly)
- Hover effects and transitions
- Loading spinners
- Color-coded alerts (green for success, red for errors)

## Testing the Integration

### 1. Start the Backend
Ensure your Spring Boot application is running on `http://localhost:8080`

### 2. Start the Frontend
```bash
cd C:\Users\Youcode\WebstormProjects\AngularTest
npm start
```

### 3. Test the Features

#### View Products
1. Navigate to http://localhost:4200/products
2. Products should load automatically
3. Verify all columns display correctly

#### Create Product
1. Click "Add Product" button
2. Fill in the form:
   - Name: "Test Product"
   - Production Time: 5
   - Cost: 99.99
   - Stock: 100
3. Click "Create"
4. Verify success message appears
5. Verify product appears in table

#### Search Product
1. Type product name in search bar
2. Press Enter or click "Search" button
3. Verify filtered results appear
4. Click X to clear search

#### Edit Product
1. Click "Edit" on any product row
2. Modify the product details
3. Click "Update"
4. Verify success message
5. Verify changes in table

#### Delete Product
1. Click "Delete" on any product row
2. Confirm deletion in popup
3. Verify success message
4. Verify product removed from table

## Error Handling

The application handles the following error scenarios:

1. **Network Errors**: Connection failures to backend
2. **404 Not Found**: Product doesn't exist
3. **400 Bad Request**: Invalid product data
4. **Validation Errors**: Empty required fields, negative values
5. **Server Errors**: 500 Internal Server Error

All errors display user-friendly messages in red alert boxes.

## Future Enhancements

Potential features to add:

1. **BOM Management**: Add/edit bill of materials for products
2. **Pagination**: For large product lists
3. **Sorting**: Sort by any column
4. **Filtering**: Filter by stock level, cost range, etc.
5. **Export**: Export products to CSV/Excel
6. **Bulk Operations**: Select and delete multiple products
7. **Product Images**: Upload and display product images
8. **Product Categories**: Categorize products
9. **Stock Alerts**: Notifications for low stock
10. **Audit Log**: Track product changes

## API Response Examples

### GET /api/products
```json
[
  {
    "idProduct": 1,
    "name": "Laptop",
    "productionTime": 10.5,
    "cost": 899.99,
    "stock": 50,
    "boms": []
  }
]
```

### POST /api/products (Create)
Request:
```json
{
  "name": "New Product",
  "productionTime": 5,
  "cost": 99.99,
  "stock": 100,
  "boms": []
}
```

Response:
```json
{
  "idProduct": 2,
  "name": "New Product",
  "productionTime": 5,
  "cost": 99.99,
  "stock": 100
}
```

### DELETE /api/products/1
Response:
```json
"success"
```

## Troubleshooting

### Products not loading
- Verify backend is running on port 8080
- Check browser console for CORS errors
- Verify JWT token is valid and included in requests
- Check network tab in DevTools for API responses

### Create/Update fails
- Verify all required fields are filled
- Check validation rules (positive numbers, non-empty strings)
- Check backend logs for detailed error messages
- Verify user has correct role permissions

### Search not working
- Verify search endpoint is implemented in backend
- Check if search term contains special characters
- Verify backend returns correct response format

## Notes

- All API calls are logged to browser console for debugging
- The component uses standalone mode (no NgModule required)
- FormsModule is imported for two-way data binding with [(ngModel)]
- The service uses HttpClient with proper error handling
- Authentication is handled via JWT tokens in auth interceptor

