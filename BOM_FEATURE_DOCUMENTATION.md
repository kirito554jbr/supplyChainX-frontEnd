# Bill of Materials (BOM) Management - Frontend Implementation

## Overview
This document describes the Bill of Materials (BOM) frontend implementation for the SupplyChainX application. The BOM feature allows users to define the raw materials required to produce each product, creating a mapping between products and their material requirements.

## Features Implemented

### 1. **BOM List View**
- Display all BOM entries in a clean, organized table
- Show product information (name, ID) with visual icons
- Show material information (name, ID, unit) with visual icons
- Display quantity required for each material
- Responsive design with mobile support

### 2. **Create BOM Entry**
- Add new bill of materials entry
- Select product from dropdown (shows current stock)
- Select material from dropdown (shows current stock and unit)
- Input quantity required
- Real-time unit display based on selected material
- Form validation

### 3. **Edit BOM Entry**
- Update existing BOM entries
- Pre-fill form with current values
- Same validation as create form

### 4. **Delete BOM Entry**
- Delete BOM entries with confirmation dialog
- Immediate UI update after deletion

### 5. **Filtering**
- Filter by product
- Filter by material
- Clear all filters
- Real-time filtering without API calls

### 6. **Error Handling**
- User-friendly error messages
- Loading states during API calls
- Form validation errors

## File Structure

```
src/
├── api/
│   └── bom.api.ts                          # BOM API endpoints configuration
├── features/
│   └── production/
│       └── bom/
│           ├── bom.component.ts            # Main BOM component logic
│           ├── bom.component.html          # BOM template
│           ├── bom.component.css           # BOM styles
│           └── bom.component.spec.ts       # Unit tests
└── shared/
    └── components/
        └── services/
            ├── bom.service.ts              # BOM API service
            └── product.service.ts          # Product API service
```

## API Integration

### BOM API Endpoints
```typescript
GET    /api/boms           - Get all BOMs
GET    /api/boms/{id}      - Get BOM by ID
POST   /api/boms           - Create new BOM
PUT    /api/boms/{id}      - Update BOM
DELETE /api/boms/{id}      - Delete BOM
```

### Data Models

#### Bom Interface
```typescript
export interface Bom {
  idBOM?: number;        // Optional for new entries
  product_id: number;    // Foreign key to Product
  material_id: number;   // Foreign key to RawMaterial
  quantity: string;      // Quantity required (stored as string for precision)
}
```

## Services

### BomService
Located at: `src/shared/components/services/bom.service.ts`

**Methods:**
- `getAllBOMs()`: Fetch all BOM entries
- `getBOMById(id)`: Fetch specific BOM entry
- `createBOM(bom)`: Create new BOM entry
- `updateBOM(id, bom)`: Update existing BOM entry
- `deleteBOM(id)`: Delete BOM entry

### ProductService
Located at: `src/shared/components/services/product.service.ts`

**Methods:**
- `getAllProducts()`: Fetch all products
- `getProductById(id)`: Fetch specific product

## Component Usage

### BomComponent
Located at: `src/features/production/bom/bom.component.ts`

**Key Properties:**
- `boms`: Array of all BOM entries
- `products`: Array of all products
- `materials`: Array of all raw materials
- `currentBom`: Currently selected BOM for editing
- `showForm`: Boolean to control modal visibility
- `isEditMode`: Boolean to differentiate create/edit modes

**Key Methods:**
- `loadBOMs()`: Load all BOM entries
- `loadProducts()`: Load all products
- `loadMaterials()`: Load all materials
- `openCreateForm()`: Open modal for creating new BOM
- `openEditForm(bom)`: Open modal for editing existing BOM
- `saveBom()`: Save BOM (create or update)
- `deleteBom(id)`: Delete BOM entry
- `getProductName(id)`: Get product name by ID
- `getMaterialName(id)`: Get material name by ID
- `getMaterialUnit(id)`: Get material unit by ID

## Routing

### Route Configuration
```typescript
{
  path: 'production/bom',
  loadComponent: () => import('../features/production/bom/bom.component')
    .then(m => m.BomComponent)
}
```

### Navigation
The BOM page can be accessed via:
- URL: `/production/bom`
- Navigation bar: "BOM" link

## UI/UX Features

### Design Elements
1. **Modern Card-Based Layout**: Clean white cards with shadows
2. **Icon-Based Visuals**: SVG icons for better visual hierarchy
3. **Color Coding**:
   - Blue: Products
   - Green: Materials
   - Red: Delete actions
   - Gray: Secondary actions

4. **Responsive Tables**: Horizontal scroll on mobile devices
5. **Modal Forms**: Overlay forms for create/edit operations
6. **Loading States**: Spinners during API calls
7. **Empty States**: Helpful messages when no data available

### Accessibility
- Semantic HTML elements
- ARIA labels for screen readers
- Keyboard navigation support
- Focus states for interactive elements

## Validation

### Form Validation
- Product selection required
- Material selection required
- Quantity must be greater than 0
- Quantity must be a valid number

### Client-Side Validation
All validation is performed before API calls to provide immediate feedback.

## Error Handling

### Error Types
1. **Network Errors**: Connection failures
2. **API Errors**: Backend validation errors
3. **Validation Errors**: Form validation failures

### Error Display
- Red alert banner at top of page
- Dismissible error messages
- Clear error descriptions

## Usage Instructions

### Creating a BOM Entry
1. Click "Add BOM Entry" button
2. Select a product from dropdown
3. Select a material from dropdown
4. Enter the quantity required
5. Click "Create" button

### Editing a BOM Entry
1. Click the edit icon (pencil) on a BOM row
2. Modify the fields as needed
3. Click "Update" button

### Deleting a BOM Entry
1. Click the delete icon (trash) on a BOM row
2. Confirm deletion in the dialog
3. Entry is removed immediately

### Filtering BOMs
1. Select a product from the "Product" filter dropdown
2. Select a material from the "Material" filter dropdown
3. Click "Clear Filters" to reset

## Testing

### Unit Tests
Located at: `src/features/production/bom/bom.component.spec.ts`

Run tests with:
```bash
ng test
```

### Manual Testing Checklist
- [ ] Create new BOM entry
- [ ] Edit existing BOM entry
- [ ] Delete BOM entry
- [ ] Filter by product
- [ ] Filter by material
- [ ] Clear filters
- [ ] Form validation
- [ ] Error handling
- [ ] Loading states
- [ ] Responsive design
- [ ] Navigation

## Dependencies

### Required Angular Packages
- `@angular/common`: CommonModule, FormsModule
- `@angular/router`: Routing functionality
- `@angular/common/http`: HTTP client for API calls

### Required Services
- `BomService`: BOM API operations
- `ProductService`: Product data
- `RawMaterialsService`: Material data

## Future Enhancements

### Potential Features
1. **Bulk Import**: Import multiple BOM entries from CSV/Excel
2. **BOM Validation**: Check material availability before saving
3. **Cost Calculation**: Calculate total material cost per product
4. **BOM Templates**: Save and reuse common BOM patterns
5. **Material Substitution**: Define alternative materials
6. **Version Control**: Track BOM changes over time
7. **Export Functionality**: Export BOMs to PDF/Excel
8. **Search Functionality**: Full-text search across BOMs
9. **Sorting**: Sort table columns
10. **Pagination**: Handle large datasets efficiently

## Backend Integration

### Backend Controller
Located at: `org.example.supplychainx.Controller.Production.BOMController`

### BOMDTO Structure
```java
public class BOMDTO {
    private Long idBOM;
    private Long product_id;
    private Long material_id;
    private String quantity;
}
```

### API Documentation
The backend uses Swagger/OpenAPI for API documentation.
Access at: `http://localhost:8080/swagger-ui.html` (adjust port as needed)

## Environment Configuration

### API Base URL
Configured in: `src/core/config/environment.ts`

```typescript
export const environment = {
  apiUrl: 'http://localhost:8080/api'
};
```

## Troubleshooting

### Common Issues

1. **BOM entries not loading**
   - Check API endpoint configuration
   - Verify backend is running
   - Check browser console for errors

2. **Products/Materials not showing in dropdowns**
   - Ensure Product and Material services are working
   - Check if backend has data
   - Verify API endpoints

3. **Form not submitting**
   - Check form validation
   - Verify all required fields are filled
   - Check browser console for errors

4. **Styling issues**
   - Ensure Tailwind CSS is configured
   - Check if styles.css imports Tailwind
   - Clear browser cache

## Performance Considerations

### Optimization Techniques
1. **Lazy Loading**: Component is lazy-loaded via routing
2. **OnPush Change Detection**: Can be added for better performance
3. **Caching**: Consider implementing service-level caching
4. **Virtual Scrolling**: For large datasets (future enhancement)

## Security

### Data Validation
- Client-side validation for user experience
- Server-side validation for security
- No sensitive data in frontend

### Authentication
- Ensure proper authentication is in place
- Protected routes (to be implemented)
- JWT token handling (if applicable)

## Maintenance

### Code Style
- Follow Angular style guide
- Use TypeScript strict mode
- Document complex logic
- Keep components focused and small

### Version Control
- Commit frequently with clear messages
- Use feature branches
- Review code before merging

## Support

For issues or questions:
1. Check this documentation
2. Review backend API documentation
3. Check Angular documentation
4. Contact development team

---

**Last Updated**: January 13, 2026
**Version**: 1.0.0
**Author**: SupplyChainX Development Team

