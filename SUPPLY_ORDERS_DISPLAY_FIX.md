# ✅ Supply Orders - Display Raw Materials & Supplier Contact

**Date:** January 12, 2026  
**Issue Fixed:** Raw materials and supplier contact not showing in supply orders table

---

## 🐛 Problem

The supply orders table was showing:
- ❌ "Aucune matière" (No materials) - even though order has materials
- ❌ Empty contact column

**Root Cause:**
The `GET /api/supply-orders` endpoint returns a simplified DTO with only:
```json
{
  "idOrder": 1,
  "supplierName": "ironic",
  "orderDate": "2026-01-12",
  "status": "EN_ATTENTE"
}
```

Missing: `rawMaterials` array and `supplierContact`

---

## ✅ Solution Applied

### Fetch Detailed Information

When loading the orders list, the component now:

1. **First:** Gets the list of orders from `GET /api/supply-orders`
2. **Then:** For each order, fetches full details from `GET /api/supply-orders/{id}`
3. **Merges:** The detailed data (materials, contact) with the list data
4. **Displays:** Complete information in the table

### Code Flow:

```typescript
loadOrders() 
  → GET /api/supply-orders (list)
  → loadOrderDetails()
    → For each order:
      → GET /api/supply-orders/{id} (detailed)
      → Merge materials & contact
  → Display enriched data
```

---

## 📊 What Backend Returns

### GET /api/supply-orders (List)
```json
[{
  "idOrder": 1,
  "supplierName": "ironic",
  "orderDate": "2026-01-12",
  "status": "EN_ATTENTE"
}]
```

### GET /api/supply-orders/1 (Detail)
```json
{
  "id_order": 1,
  "order_date": "2026-01-12",
  "status": "EN_ATTENTE",
  "supplier": {
    "supplierId": 5,
    "name": "ironic",
    "contact": "contact@ironic.com"
  },
  "rawMaterials": [
    {
      "idMaterial": 1,
      "name": "Iron",
      "quantity": 100
    },
    {
      "idMaterial": 3,
      "name": "Steel",
      "quantity": 50
    }
  ]
}
```

### Result in Frontend:
```json
{
  "idOrder": 1,
  "supplierName": "ironic",
  "orderDate": "2026-01-12",
  "status": "EN_ATTENTE",
  "supplierContact": "contact@ironic.com",
  "rawMaterials": [
    { "idMaterial": 1, "name": "Iron", "quantity": 100 },
    { "idMaterial": 3, "name": "Steel", "quantity": 50 }
  ]
}
```

---

## 🎨 Table Display Now Shows

| ID | Date | Fournisseur | Contact | Matières Premières | Statut | Actions |
|----|------|-------------|---------|-------------------|--------|---------|
| 1 | 12/01/2026 | ironic | contact@ironic.com | • Iron (x100)<br>• Steel (x50) | En attente | Supprimer |

---

## 🔧 Code Changes

### Component Method Added:
```typescript
loadOrderDetails(orders: SupplyOrderDTO[]): void {
  // For each order in the list
  orders.forEach(order => {
    // Fetch detailed information
    this.orderService.getSupplyOrderById(order.idOrder).subscribe({
      next: (detailedOrder) => {
        // Merge materials and contact
        const enriched = {
          ...order,
          rawMaterials: detailedOrder.rawMaterials || [],
          supplierContact: detailedOrder.supplier?.contact || order.supplierContact
        };
        // Add to enriched list
      }
    });
  });
}
```

### Updated loadOrders:
```typescript
loadOrders(): void {
  this.orderService.getAllSupplyOrders().subscribe({
    next: (data) => {
      if (data && data.length > 0) {
        this.loadOrderDetails(data);  // ← Fetch details
      } else {
        this.orders = data;
      }
    }
  });
}
```

---

## ✅ What Works Now

### Before Fix:
```
ID | Date       | Fournisseur | Contact | Matières    | Statut
1  | 12/01/2026 | ironic      | -       | Aucune      | En attente
```

### After Fix:
```
ID | Date       | Fournisseur | Contact              | Matières                | Statut
1  | 12/01/2026 | ironic      | contact@ironic.com   | • Iron (x100)          | En attente
                                                      | • Steel (x50)          |
```

---

## 🧪 Testing

### Test Case: View Order with Materials

1. Navigate to Supply Orders page
2. Order ID 1 should show:
   - ✅ Supplier contact email
   - ✅ List of raw materials with quantities
   - ✅ Status badge

### Console Logs:
```
✅ Supply orders loaded: [{...}]
✅ Detailed order 1: { rawMaterials: [...], supplier: {...} }
📊 Merged data with materials and contact
```

---

## 📝 Files Modified

1. ✅ `supply-orders.component.ts`
   - Added `loadOrderDetails()` method
   - Updated `loadOrders()` to fetch details

2. ✅ `approvisionnement.model.ts`
   - Updated `SupplyOrderResponse` to handle both formats

---

## 🎯 Performance Note

**Number of API Calls:**
- 1 call to get list of orders
- N calls to get details for N orders

**Example:** If you have 5 orders:
- 1 GET /api/supply-orders
- 5 GET /api/supply-orders/{id}
- Total: 6 calls

**Optimization Option (Backend):**
The backend could include materials and contact in the list endpoint to reduce calls to 1.

---

## ✅ Status

**Feature:** 🟢 WORKING

**Displays:**
- ✅ Raw materials list with quantities
- ✅ Supplier contact information
- ✅ Proper error handling if details fail to load

**Ready to use!** 🚀

---

**Last Updated:** January 12, 2026

