# 🔄 Application Architecture - Backend to Frontend Flow

**Complete Guide: How Data Flows from Backend API to UI Display**

---

## 📊 Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    APPLICATION ARCHITECTURE                      │
└─────────────────────────────────────────────────────────────────┘

Backend (Spring Boot)          →    Frontend (Angular)
─────────────────────────────────────────────────────────────────

1. Controller (Java)           →    1. Service (TypeScript)
   @RestController                     HttpClient + RxJS
   @RequestMapping                     Observable patterns
   
2. Service Layer (Java)        →    2. Component (TypeScript)
   Business Logic                      State Management
   Database Operations                 Data Handling
   
3. Repository/DTO (Java)       →    3. Template (HTML)
   Data Access                         UI Rendering
   Data Transfer                       User Interaction
   
4. Database (PostgreSQL/MySQL) →    4. Browser (Display)
   Data Storage                        Visual Output
```

---

## 🎯 Complete CRUD Flow - Raw Materials Example

### **1️⃣ READ (Display Materials)**

#### Step-by-Step Flow:

```
User Opens Page
      ↓
Component Initializes
      ↓
ngOnInit() Called
      ↓
loadMaterials() Method
      ↓
Service Method: getAllRawMaterials()
      ↓
HTTP GET Request
      ↓
Backend Controller: @GetMapping("/api/rawMaterials")
      ↓
Service Layer: findAllRawMaterials()
      ↓
Repository: findAll()
      ↓
Database Query: SELECT * FROM raw_materials
      ↓
Data Returns (Java Objects)
      ↓
Convert to DTO (RawMaterialDTO)
      ↓
HTTP Response (JSON)
      ↓
Frontend Service Receives Observable
      ↓
Component Subscribe Processes Data
      ↓
Update Component State: materials = data
      ↓
Template Binding: *ngFor="let material of materials"
      ↓
Browser Renders Table
      ↓
User Sees Data! ✅
```

---

### **Detailed Code Flow:**

#### **Frontend Component (raw-material.component.ts)**

```typescript
// 1. Component Initialization
export class RawMaterialComponent implements OnInit {
  materials: RawMaterial[] = [];  // State variable
  isLoading = false;
  error: string | null = null;

  constructor(
    private materialsService: RawMaterialsService  // Inject service
  ) {}

  // 2. Lifecycle Hook - Called when component loads
  ngOnInit(): void {
    console.log('🚀 Component Initialized');
    this.loadMaterials();  // Trigger data fetch
  }

  // 3. Load Data Method
  loadMaterials(): void {
    this.isLoading = true;  // Show loading spinner
    this.error = null;      // Clear previous errors

    // 4. Call Service Method
    this.materialsService.getAllRawMaterials().subscribe({
      // 5. Success Handler - Runs when data arrives
      next: (data) => {
        console.log('✅ Data received:', data);
        this.materials = data;  // Update state
        this.isLoading = false; // Hide spinner
      },
      // 6. Error Handler - Runs if request fails
      error: (err) => {
        console.error('❌ Error:', err);
        this.error = err.message;
        this.isLoading = false;
      }
    });
  }
}
```

#### **Frontend Service (raw-materials.service.ts)**

```typescript
@Injectable({ providedIn: 'root' })
export class RawMaterialsService {
  private apiUrl = `${environment.apiUrl}/rawMaterials`;
  // apiUrl = 'http://localhost:8080/api/rawMaterials'

  constructor(private http: HttpClient) {}

  // Service method returns Observable
  getAllRawMaterials(): Observable<RawMaterial[]> {
    console.log('📡 Making HTTP GET request to:', this.apiUrl);
    
    return this.http.get<RawMaterial[]>(this.apiUrl).pipe(
      tap(data => console.log('✅ Response received:', data)),
      catchError(this.handleError)
    );
  }
}
```

#### **HTTP Request Generated**

```http
GET http://localhost:8080/api/rawMaterials HTTP/1.1
Host: localhost:8080
Accept: application/json
Content-Type: application/json
```

#### **Backend Controller (RawMaterialController.java)**

```java
@RestController
@RequestMapping("/api/rawMaterials")
@CrossOrigin(origins = "http://localhost:4200")
public class RawMaterialController {
    
    private final RawMaterialService service;
    
    @GetMapping
    public ResponseEntity<List<RawMaterialDTO>> getRawMaterials() {
        // 1. Controller receives request
        System.out.println("📥 GET request received");
        
        // 2. Call service layer
        List<RawMaterialDTO> materials = service.findAllRawMaterials();
        
        // 3. Return response
        return ResponseEntity.ok(materials);
    }
}
```

#### **Backend Service (RawMaterialService.java)**

```java
@Service
public class RawMaterialService {
    
    private final RawMaterialRepository repository;
    
    public List<RawMaterialDTO> findAllRawMaterials() {
        // 1. Query database
        List<RawMaterial> entities = repository.findAll();
        
        // 2. Convert entities to DTOs
        return entities.stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }
    
    private RawMaterialDTO convertToDTO(RawMaterial entity) {
        RawMaterialDTO dto = new RawMaterialDTO();
        dto.setIdRawMaterial(entity.getIdRawMaterial());
        dto.setName(entity.getName());
        dto.setStock(entity.getStock());
        dto.setMinStock(entity.getMinStock());
        dto.setUnit(entity.getUnit());
        // Get supplier names
        dto.setSuppliers(entity.getSuppliers()
            .stream()
            .map(Supplier::getName)
            .collect(Collectors.toList()));
        return dto;
    }
}
```

#### **Backend Response (JSON)**

```json
[
  {
    "idRawMaterial": 1,
    "name": "iron",
    "stock": 300,
    "minStock": 50,
    "unit": "kg",
    "suppliers": ["ironic", "woody"]
  },
  {
    "idRawMaterial": 2,
    "name": "wood",
    "stock": 200,
    "minStock": 100,
    "unit": "kg",
    "suppliers": ["woody"]
  }
]
```

#### **Frontend Template (raw-material.component.html)**

```html
<!-- Loading State -->
<div *ngIf="isLoading" class="spinner">Loading...</div>

<!-- Error State -->
<div *ngIf="error" class="error">{{ error }}</div>

<!-- Data Display -->
<table *ngIf="!isLoading">
  <thead>
    <tr>
      <th>ID</th>
      <th>Nom</th>
      <th>Stock</th>
      <th>Fournisseurs</th>
    </tr>
  </thead>
  <tbody>
    <!-- Loop through materials array -->
    <tr *ngFor="let material of materials">
      <td>{{ material.idRawMaterial }}</td>
      <td>{{ material.name }}</td>
      <td>{{ material.stock }}</td>
      <td>
        <!-- Loop through suppliers -->
        <span *ngFor="let supplier of material.suppliers">
          {{ supplier }}
        </span>
      </td>
    </tr>
  </tbody>
</table>
```

---

## 2️⃣ CREATE (Add New Material)

### Complete Flow:

```
User Clicks "Nouvelle Matière"
      ↓
openCreateForm() → Shows Modal
      ↓
User Fills Form (name, unit, stock, minStock)
      ↓
User Selects Suppliers (checkboxes)
      ↓
User Clicks "Créer"
      ↓
saveData() → Validates Form
      ↓
createMaterial() Method
      ↓
Service: createRawMaterial(materialData)
      ↓
HTTP POST /api/rawMaterials
Body: { name, stock, minStock, unit }
      ↓
Backend Controller: @PostMapping
      ↓
Service: saveRawMaterial(dto)
      ↓
Repository: save(entity)
      ↓
Database: INSERT INTO raw_materials...
      ↓
Returns Created Entity (with ID)
      ↓
HTTP Response: { id: 5, name: "Steel", ... }
      ↓
Frontend Receives Response
      ↓
If Suppliers Selected:
  → Loop Through Each Supplier
  → POST /api/rawMaterials/5/suppliers/1
  → POST /api/rawMaterials/5/suppliers/3
      ↓
Reload Materials List
      ↓
Close Form
      ↓
Show Success Alert
      ↓
User Sees New Material in Table! ✅
```

### Code Example:

#### **Frontend Component**

```typescript
createMaterial(): void {
  this.isLoading = true;
  
  // 1. Prepare data (remove ID for new material)
  const materialToCreate = { ...this.currentMaterial };
  delete materialToCreate.idRawMaterial;
  
  // 2. Call service to create material
  this.materialsService.createRawMaterial(materialToCreate).subscribe({
    next: (created) => {
      console.log('✅ Material created:', created);
      
      // 3. If suppliers selected, add them
      if (this.selectedSupplierIds.length > 0 && created.idRawMaterial) {
        this.addSuppliersToMaterial(created.idRawMaterial, this.selectedSupplierIds);
      } else {
        // 4. Add to local array and close form
        this.materials.push(created);
        this.closeForm();
        this.isLoading = false;
        alert('Matière première créée!');
      }
    },
    error: (err) => {
      this.error = err.message;
      this.isLoading = false;
      alert(this.error);
    }
  });
}
```

#### **Frontend Service**

```typescript
createRawMaterial(material: RawMaterial): Observable<RawMaterial> {
  console.log('📡 POST request to:', this.apiUrl);
  console.log('📤 Sending data:', material);
  
  return this.http.post<RawMaterial>(this.apiUrl, material, this.httpOptions).pipe(
    tap(created => console.log('✅ Created:', created)),
    catchError(this.handleError)
  );
}
```

#### **HTTP Request**

```http
POST http://localhost:8080/api/rawMaterials HTTP/1.1
Content-Type: application/json

{
  "name": "Steel",
  "stock": 500,
  "minStock": 100,
  "unit": "kg"
}
```

#### **Backend Controller**

```java
@PostMapping
public ResponseEntity<RawMaterialDTO> createRawMaterial(@RequestBody RawMaterialDTO dto) {
    System.out.println("📥 POST request received");
    System.out.println("📦 Data: " + dto);
    
    // Save to database
    RawMaterialDTO created = service.saveRawMaterial(dto);
    
    // Return 201 Created with entity
    return ResponseEntity.status(201).body(created);
}
```

---

## 3️⃣ UPDATE (Edit Material)

### Complete Flow:

```
User Clicks "Modifier" Button
      ↓
openEditForm(material) → Pre-fills Form
      ↓
loadCurrentSuppliers() → Pre-checks Supplier Boxes
      ↓
User Modifies Fields
      ↓
User Changes Suppliers (check/uncheck)
      ↓
User Clicks "Mettre à jour"
      ↓
saveData() → updateMaterial()
      ↓
Service: updateRawMaterial(id, data)
      ↓
HTTP PUT /api/rawMaterials/5
Body: { name, stock, minStock, unit }
      ↓
Backend Controller: @PutMapping("/{id}")
      ↓
Service: updateRawMaterial(id, dto)
      ↓
Repository: save(entity) [updates existing]
      ↓
Database: UPDATE raw_materials SET ... WHERE id=5
      ↓
Returns Updated Entity
      ↓
Frontend Receives Response
      ↓
Update Suppliers:
  → Detect Changes (add/remove)
  → DELETE /api/rawMaterials/5/suppliers/2 (remove)
  → POST /api/rawMaterials/5/suppliers/7 (add)
      ↓
Reload Materials List
      ↓
Close Form
      ↓
Show Success Alert
      ↓
User Sees Updated Material! ✅
```

### Code Example:

#### **Frontend Component**

```typescript
updateMaterial(): void {
  const materialId = this.currentMaterial.idRawMaterial!;
  
  // 1. Update material details
  this.materialsService.updateRawMaterial(materialId, this.currentMaterial).subscribe({
    next: (updated) => {
      console.log('✅ Material updated:', updated);
      
      // 2. Update suppliers if changed
      this.updateMaterialSuppliers(updated);
    },
    error: (err) => {
      this.error = err.message;
      this.isLoading = false;
    }
  });
}

updateMaterialSuppliers(material: RawMaterial): void {
  const materialId = material.idRawMaterial!;
  
  // Get current supplier IDs from material
  const currentSupplierIds = this.getCurrentSupplierIds(material);
  
  // Find differences
  const suppliersToRemove = currentSupplierIds.filter(
    id => !this.selectedSupplierIds.includes(id)
  );
  const suppliersToAdd = this.selectedSupplierIds.filter(
    id => !currentSupplierIds.includes(id)
  );
  
  console.log('🔄 Remove:', suppliersToRemove);
  console.log('➕ Add:', suppliersToAdd);
  
  // Execute changes
  this.removeSuppliers(materialId, suppliersToRemove, () => {
    this.addSuppliers(materialId, suppliersToAdd, () => {
      this.loadMaterials();  // Reload to show changes
      this.closeForm();
      alert('Matière première mise à jour!');
    });
  });
}
```

#### **HTTP Requests**

```http
# 1. Update Material
PUT http://localhost:8080/api/rawMaterials/5 HTTP/1.1
Content-Type: application/json

{
  "idRawMaterial": 5,
  "name": "Steel",
  "stock": 600,
  "minStock": 150,
  "unit": "kg"
}

# 2. Remove Supplier
DELETE http://localhost:8080/api/rawMaterials/5/suppliers/2 HTTP/1.1

# 3. Add Supplier
POST http://localhost:8080/api/rawMaterials/5/suppliers/7 HTTP/1.1
```

---

## 4️⃣ DELETE (Remove Material)

### Complete Flow:

```
User Clicks "Supprimer" Button
      ↓
deleteMaterial(id) Method
      ↓
Show Confirmation Dialog
      ↓
User Confirms
      ↓
Service: deleteRawMaterial(id)
      ↓
HTTP DELETE /api/rawMaterials/5
      ↓
Backend Controller: @DeleteMapping("/{id}")
      ↓
Service: deleteRawMaterial(id)
      ↓
Repository: deleteById(id)
      ↓
Database: DELETE FROM raw_materials WHERE id=5
      ↓
Returns Success Message
      ↓
Frontend Receives Response
      ↓
Remove from Local Array:
  materials = materials.filter(m => m.id !== id)
      ↓
Show Success Alert
      ↓
User Sees Material Removed from Table! ✅
```

### Code Example:

#### **Frontend Component**

```typescript
deleteMaterial(id: number): void {
  // 1. Confirmation
  if (!confirm('Êtes-vous sûr de vouloir supprimer cette matière première?')) {
    return;
  }
  
  this.isLoading = true;
  
  // 2. Call service
  this.materialsService.deleteRawMaterial(id).subscribe({
    next: () => {
      console.log('✅ Material deleted:', id);
      
      // 3. Remove from local array (optimistic update)
      this.materials = this.materials.filter(m => m.idRawMaterial !== id);
      
      this.isLoading = false;
      alert('Matière première supprimée!');
    },
    error: (err) => {
      this.error = err.message;
      this.isLoading = false;
      alert('Erreur lors de la suppression');
    }
  });
}
```

#### **HTTP Request**

```http
DELETE http://localhost:8080/api/rawMaterials/5 HTTP/1.1
```

---

## 🔄 Supply Orders - Complete CRUD Flow

### **READ Orders**

```
Component: loadOrders()
      ↓
Service: getAllSupplyOrders()
      ↓
GET /api/supply-orders
      ↓
Backend Returns:
[{
  id_order: 1,
  order_date: "2026-01-12",
  status: "EN_ATTENTE",
  supplier: { name: "ironic", contact: "..." },
  rawMaterials: [{ name: "iron", quantity: 100 }]
}]
      ↓
Component: orders = data
      ↓
Template: *ngFor="let order of orders"
      ↓
Display: Table with orders
```

### **CREATE Order**

```
User Fills Form:
  - Select Supplier
  - Add Materials (multiple)
      ↓
Component: createOrder()
      ↓
Build Request:
{
  date: "2026-01-12",
  supplierId: 5,
  rawMaterials: [
    { rawMaterialId: 1, quantity: 100 },
    { rawMaterialId: 3, quantity: 50 }
  ]
}
      ↓
Service: createSupplyOrder(request)
      ↓
POST /api/supply-orders
      ↓
Backend Creates Order
      ↓
Returns: SupplyOrderResponse with full details
      ↓
Component: Add to orders array
      ↓
Display: New order in table
```

### **UPDATE Status**

```
User Selects New Status from Dropdown
      ↓
Component: updateOrderStatus(id, "RECUE")
      ↓
Service: updateStatus(id, StatusSupply.RECUE)
      ↓
PATCH /api/supply-orders/1/status?status=RECUE
      ↓
Backend:
  - Updates status
  - Increases material stocks (if RECUE)
      ↓
Returns: Updated order
      ↓
Component: Update order in array
      ↓
Display: Green badge "Reçue"
      ↓
Alert: "Stocks mis à jour automatiquement!"
```

---

## 📦 Data Flow Summary

### **Angular Architecture Layers:**

```
┌─────────────────────────────────────┐
│         COMPONENT LAYER             │
│  - State Management (variables)     │
│  - UI Logic                         │
│  - User Interactions                │
│  - Lifecycle Hooks                  │
└─────────────────────────────────────┘
              ↓ Inject
┌─────────────────────────────────────┐
│          SERVICE LAYER              │
│  - HTTP Requests                    │
│  - Observable Handling              │
│  - Error Handling                   │
│  - Business Logic                   │
└─────────────────────────────────────┘
              ↓ HttpClient
┌─────────────────────────────────────┐
│         HTTP REQUEST                │
│  - REST API Calls                   │
│  - JSON Serialization               │
│  - Headers & Auth                   │
└─────────────────────────────────────┘
              ↓ Network
┌─────────────────────────────────────┐
│      BACKEND CONTROLLER             │
│  - Request Mapping                  │
│  - Validation                       │
│  - Response Building                │
└─────────────────────────────────────┘
              ↓ Service Call
┌─────────────────────────────────────┐
│       BACKEND SERVICE               │
│  - Business Logic                   │
│  - DTO Conversion                   │
│  - Transaction Management           │
└─────────────────────────────────────┘
              ↓ Repository
┌─────────────────────────────────────┐
│         REPOSITORY                  │
│  - JPA Operations                   │
│  - Query Building                   │
│  - Entity Management                │
└─────────────────────────────────────┘
              ↓ SQL
┌─────────────────────────────────────┐
│          DATABASE                   │
│  - Data Storage                     │
│  - Query Execution                  │
│  - Constraints & Relations          │
└─────────────────────────────────────┘
```

---

## 🎯 Key Concepts

### **1. Observable Pattern (RxJS)**

Frontend uses Observables for async operations:

```typescript
// Service returns Observable
getAllMaterials(): Observable<Material[]> {
  return this.http.get<Material[]>(url);
}

// Component subscribes to Observable
this.service.getAllMaterials().subscribe({
  next: (data) => { /* Handle success */ },
  error: (err) => { /* Handle error */ }
});
```

### **2. Dependency Injection**

Services are injected into components:

```typescript
constructor(
  private materialsService: RawMaterialsService,
  private suppliersService: SuppliersService
) {}
```

### **3. Data Binding**

Template binds to component state:

```html
<!-- One-way binding -->
<div>{{ material.name }}</div>

<!-- Two-way binding -->
<input [(ngModel)]="currentMaterial.name">

<!-- Event binding -->
<button (click)="deleteMaterial(id)">Delete</button>

<!-- Property binding -->
<div [ngClass]="{ 'active': isActive }">

<!-- Structural directives -->
<tr *ngFor="let item of items">
<div *ngIf="showForm">
```

### **4. State Management**

Component manages local state:

```typescript
materials: RawMaterial[] = [];  // Data
isLoading = false;              // UI state
error: string | null = null;    // Error state
showForm = false;               // Modal state
```

---

## 📱 Complete Example: Creating a Material with Suppliers

### **1. User Interaction**

```html
<!-- User clicks button -->
<button (click)="openCreateForm()">
  + Nouvelle Matière
</button>
```

### **2. Component Method**

```typescript
openCreateForm(): void {
  this.isEditMode = false;
  this.currentMaterial = this.getEmptyMaterial();
  this.selectedSupplierIds = [];
  this.showForm = true;  // Show modal
}
```

### **3. User Fills Form**

```html
<!-- Two-way data binding -->
<input [(ngModel)]="currentMaterial.name">
<input [(ngModel)]="currentMaterial.stock">

<!-- Supplier checkboxes -->
<input type="checkbox" 
       [checked]="isSupplierSelected(supplier.id)"
       (change)="toggleSupplierSelection(supplier.id)">
```

### **4. Form Submission**

```typescript
saveData(): void {
  if (this.isEditMode) {
    this.updateMaterial();
  } else {
    this.createMaterial();  // New material
  }
}
```

### **5. Create Material**

```typescript
createMaterial(): void {
  // Remove ID
  const data = { ...this.currentMaterial };
  delete data.idRawMaterial;
  
  // POST request
  this.materialsService.createRawMaterial(data).subscribe({
    next: (created) => {
      // Material created with ID from backend
      if (this.selectedSupplierIds.length > 0) {
        // Add suppliers
        this.addSuppliersToMaterial(created.idRawMaterial!, this.selectedSupplierIds);
      } else {
        this.materials.push(created);
        this.closeForm();
      }
    }
  });
}
```

### **6. Add Suppliers**

```typescript
addSuppliersToMaterial(materialId: number, supplierIds: number[]): void {
  supplierIds.forEach(supplierId => {
    // POST for each supplier
    this.materialsService.addSupplierToMaterial(materialId, supplierId).subscribe({
      next: () => {
        console.log(`Supplier ${supplierId} added`);
        // When all done, reload
        if (allCompleted) {
          this.loadMaterials();
        }
      }
    });
  });
}
```

### **7. Service Methods**

```typescript
// Create material
createRawMaterial(material: RawMaterial): Observable<RawMaterial> {
  return this.http.post<RawMaterial>(this.apiUrl, material);
}

// Add supplier to material
addSupplierToMaterial(materialId: number, supplierId: number): Observable<string> {
  const url = `${this.apiUrl}/${materialId}/suppliers/${supplierId}`;
  return this.http.post(url, null, { responseType: 'text' });
}
```

### **8. Backend Processing**

```java
// Create material
@PostMapping
public ResponseEntity<RawMaterialDTO> create(@RequestBody RawMaterialDTO dto) {
    RawMaterialDTO created = service.save(dto);
    return ResponseEntity.status(201).body(created);
}

// Add supplier
@PostMapping("/{materialId}/suppliers/{supplierId}")
public ResponseEntity<String> addSupplier(
    @PathVariable Long materialId,
    @PathVariable Long supplierId
) {
    service.addSupplierToMaterial(materialId, supplierId);
    return ResponseEntity.ok("Supplier added");
}
```

### **9. Reload & Display**

```typescript
loadMaterials(): void {
  this.materialsService.getAllRawMaterials().subscribe({
    next: (data) => {
      this.materials = data;  // Update state
      // Template automatically re-renders
    }
  });
}
```

### **10. Template Updates**

```html
<!-- Angular automatically updates UI -->
<tr *ngFor="let material of materials">
  <td>{{ material.name }}</td>
  <td>
    <span *ngFor="let supplier of material.suppliers">
      {{ supplier }}
    </span>
  </td>
</tr>
```

---

## ✅ Summary

### **Data Flow Pattern:**

```
User Action 
  → Component Method 
    → Service Call 
      → HTTP Request 
        → Backend Controller 
          → Service Layer 
            → Repository 
              → Database
              
← Database Response 
  ← Repository 
    ← Service Layer 
      ← Controller 
        ← HTTP Response 
          ← Service Observable 
            ← Component Subscribe 
              ← State Update 
                ← Template Binding 
                  ← UI Update 
                    ← User Sees Result ✅
```

### **Key Technologies:**

- **Frontend:** Angular, TypeScript, RxJS, Tailwind CSS
- **Backend:** Spring Boot, Java, JPA/Hibernate
- **Communication:** REST API, JSON, HTTP
- **Patterns:** MVC, Observable, Dependency Injection, Component-based

This architecture ensures:
- ✅ Separation of concerns
- ✅ Reusable code
- ✅ Easy testing
- ✅ Scalability
- ✅ Maintainability

---

**Created:** January 12, 2026
**Application:** Angular + Spring Boot Supply Chain Management

