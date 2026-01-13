# 🚀 Quick Start - Supply Orders

## Access
```
http://localhost:4200/procurement/supply-orders
```

## Backend Setup (5 minutes)

### 1. Add CORS
```java
@RestController
@RequestMapping("/api/supply-orders")
@CrossOrigin(origins = "http://localhost:4200")  // ← Add this
public class SupplyOrderController {
```

### 2. Comment Out Auth (for testing)
```java
@GetMapping
// @RequiresRole({"ADMIN","SUPERVISEUR_LOGISTIQUE"})  // ← Comment this
public ResponseEntity<List<SupplyOrderDTO>> getAllSupplyOrders() {
```

```java
@PostMapping
// @RequiresRole({"ADMIN","RESPONSABLE_ACHATS"})  // ← Comment this
public ResponseEntity<SupplyOrderResponse> createSupplyOrder(...) {
```

```java
@DeleteMapping("/{id}")
// @RequiresRole({"ADMIN","RESPONSABLE_ACHATS"})  // ← Comment this
public ResponseEntity<String> deleteSupplyOrder(...) {
```

### 3. Verify Database
```sql
-- Need at least one supplier
SELECT * FROM suppliers;

-- Need at least one raw material
SELECT * FROM raw_materials;
```

## Test (2 minutes)

### 1. Open App
```
http://localhost:4200/procurement/supply-orders
```

### 2. Create Order
- Click "Nouvelle Commande"
- Select date
- Select supplier
- Click "Ajouter Matière"
- Select material + quantity
- Click "Créer Commande"
- ✅ Should see success message!

### 3. View Order
- Should appear in table
- Shows supplier, materials, status

### 4. Delete Order
- Click "Supprimer"
- Confirm
- ✅ Should be removed!

## Request/Response

### Creating Order
**Frontend Sends:**
```json
{
  "date": "2026-01-12",
  "supplierId": 5,
  "rawMaterials": [
    { "rawMaterialId": 1, "quantity": 1000 }
  ]
}
```

**Backend Returns:**
```json
{
  "id_order": 123,
  "order_date": "2026-01-12",
  "status": "PENDING",
  "supplier": {
    "supplierId": 5,
    "name": "ABC Supplies",
    "contact": "contact@abc.com"
  },
  "rawMaterials": [
    { "idMaterial": 1, "name": "Acier", "quantity": 1000 }
  ]
}
```

## Troubleshooting

### Can't see suppliers in dropdown?
- Check: `http://localhost:8080/api/suppliers`
- Should return list of suppliers

### Can't see materials in dropdown?
- Check: `http://localhost:8080/api/rawMaterials`
- Should return list of raw materials

### 401 Unauthorized?
- Comment out `@RequiresRole` annotations

### CORS error?
- Add `@CrossOrigin(origins = "http://localhost:4200")`

### Order not created?
- Open browser console (F12)
- Check Network tab for error details
- Check backend console for errors

## Status: ✅ READY!

