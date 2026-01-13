# BOM Management - Quick Start Guide

## What is BOM?
Bill of Materials (BOM) is a comprehensive list of raw materials, components, and quantities needed to manufacture a product. This feature allows you to define what materials are required for each product in your system.

## Quick Access
- **URL**: `http://localhost:4200/production/bom`
- **Navigation**: Click "BOM" in the top navigation bar

## Quick Actions

### 1. View All BOMs
Simply navigate to the BOM page to see all bill of materials entries in a table format.

### 2. Add New BOM Entry
```
1. Click the "Add BOM Entry" button (blue button in top right)
2. Select a product from the dropdown
3. Select a material from the dropdown
4. Enter the quantity required
5. Click "Create"
```

### 3. Edit BOM Entry
```
1. Find the BOM entry you want to edit
2. Click the pencil icon in the Actions column
3. Modify the fields
4. Click "Update"
```

### 4. Delete BOM Entry
```
1. Find the BOM entry you want to delete
2. Click the trash icon in the Actions column
3. Confirm deletion in the dialog
```

### 5. Filter BOMs
```
1. Use the "Product" dropdown to filter by product
2. Use the "Material" dropdown to filter by material
3. Click "Clear Filters" to reset
```

## Example Scenario

### Scenario: Define BOM for "Laptop Computer"

1. **Product**: Laptop Computer
   - Required materials and quantities:
     - Aluminum Sheet: 2.5 kg
     - Circuit Board: 1 unit
     - LCD Screen: 1 unit
     - Battery: 1 unit
     - Plastic Parts: 0.5 kg

2. **Steps**:
   ```
   a. Click "Add BOM Entry"
   b. Select "Laptop Computer" as product
   c. Select "Aluminum Sheet" as material
   d. Enter "2.5" as quantity
   e. Click "Create"
   
   Repeat for each material:
   - Circuit Board (1)
   - LCD Screen (1)
   - Battery (1)
   - Plastic Parts (0.5)
   ```

3. **Result**: Now you have 5 BOM entries for "Laptop Computer"

## Tips & Best Practices

### ✅ Do's
- Define all materials required before production
- Keep quantities accurate and up-to-date
- Use consistent units (the system shows the material's unit)
- Review BOMs regularly for optimization
- Filter by product to see all materials for a specific product

### ❌ Don'ts
- Don't enter zero or negative quantities
- Don't forget to save after making changes
- Don't delete BOMs that are in active use
- Don't create duplicate entries (same product + material combination)

## Common Use Cases

### 1. Production Planning
```
Use Case: Plan raw material needs for production
Steps:
1. Filter BOMs by the product you want to produce
2. Check the quantity of each material required
3. Verify material stock availability
4. Order materials if needed
```

### 2. Cost Calculation
```
Use Case: Calculate material cost for a product
Steps:
1. Filter BOMs by product
2. For each material:
   - Multiply quantity by material unit cost
   - Sum all material costs
3. Result = Total material cost per product unit
```

### 3. Material Requirements Planning (MRP)
```
Use Case: Calculate total material needs for production order
Steps:
1. Get production order quantity (e.g., 100 laptops)
2. Filter BOMs by product (Laptop Computer)
3. Multiply each BOM quantity by production quantity
   Example: Aluminum Sheet: 2.5 kg × 100 = 250 kg needed
```

## Understanding the UI

### BOM Table Columns
- **ID**: Unique identifier for the BOM entry
- **Product**: The product being manufactured
- **Material**: The raw material required
- **Quantity**: Amount of material needed (with unit)
- **Actions**: Edit and Delete buttons

### Form Fields
- **Product**: Dropdown showing all products with current stock
- **Material**: Dropdown showing all materials with current stock and unit
- **Quantity**: Number input for the amount required

### Visual Indicators
- 🔵 Blue icons = Products
- 🟢 Green icons = Materials
- 🔴 Red icons = Delete actions
- ⚪ Gray = Secondary actions

## Keyboard Shortcuts
- `Tab`: Navigate between form fields
- `Enter`: Submit form (when focused)
- `Escape`: Close modal (future feature)

## Troubleshooting

### Problem: BOM entries not showing
**Solution**: 
- Refresh the page
- Check if products and materials exist in the system
- Check browser console for errors

### Problem: Cannot select product/material
**Solution**:
- Ensure products and materials are created first
- Check if the dropdowns are loading
- Refresh the page

### Problem: Form won't submit
**Solution**:
- Ensure all required fields are filled
- Check that quantity is greater than 0
- Look for error messages in red at the top

## Data Flow

```
User Action → Frontend Validation → API Call → Backend Processing → Database → Response → UI Update
```

## Integration with Other Features

### With Products
- BOM references products
- Product stock shown in dropdown
- Used for production planning

### With Raw Materials
- BOM references materials
- Material stock and unit shown
- Used for material requirements

### With Production Orders (Future)
- BOMs will be used to calculate material needs
- Automatic material consumption
- Stock updates after production

## API Endpoints Used

```
GET    /api/boms              - List all BOMs
POST   /api/boms              - Create BOM
PUT    /api/boms/{id}         - Update BOM
DELETE /api/boms/{id}         - Delete BOM
GET    /api/products          - List products (for dropdown)
GET    /api/rawMaterials      - List materials (for dropdown)
```

## Next Steps

After setting up BOMs:
1. ✅ Create Production Orders using these BOMs
2. ✅ Track material consumption during production
3. ✅ Generate material requirement reports
4. ✅ Optimize BOMs for cost reduction

## Need Help?

- **Documentation**: See `BOM_FEATURE_DOCUMENTATION.md` for detailed technical documentation
- **Backend API**: Check Swagger documentation at `http://localhost:8080/swagger-ui.html`
- **Support**: Contact your system administrator

---

**Pro Tip**: Keep your BOMs up-to-date! Regular reviews ensure accurate production planning and cost calculations.

**Remember**: Each product can have multiple materials, and each material can be used by multiple products. The BOM acts as the bridge between them.

