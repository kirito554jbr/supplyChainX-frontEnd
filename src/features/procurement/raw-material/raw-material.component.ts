import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RawMaterialsService } from '../../../shared/components/services/raw-materials.service';
import { SuppliersService } from '../../../shared/components/services/suppliers.service';
import { AuthService } from '../../../shared/components/services/auth.service';
import { RawMaterial, Supplier } from '../../../core/models/approvisionnement.model';

@Component({
  selector: 'app-raw-material',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './raw-material.component.html',
  styleUrl: './raw-material.component.css'
})
export class RawMaterialComponent implements OnInit {
  materials: RawMaterial[] = [];
  suppliers: Supplier[] = [];
  isLoading = false;
  error: string | null = null;

  // Form data
  showForm = false;
  isEditMode = false;
  currentMaterial: RawMaterial = this.getEmptyMaterial();

  // For supplier selection
  selectedSupplierIds: number[] = [];

  // Filter
  showLowStockOnly = false;

  constructor(
    private materialsService: RawMaterialsService,
    private suppliersService: SuppliersService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    console.log('🚀 Raw Material Component Initialized');
    console.log('📍 API URL:', this.materialsService['apiUrl']);

    // Check authentication status (for debugging)
    const token = this.authService.getToken();
    console.log('🔐 Authentication Check:', {
      hasToken: !!token,
      tokenPreview: token ? `${token.substring(0, 30)}...` : 'No token'
    });

    // Let the auth interceptor handle authentication
    // If token is missing or invalid, the interceptor will redirect to login
    this.loadMaterials();
    this.loadSuppliers();
  }

  loadSuppliers(): void {
    this.suppliersService.getAllSuppliers().subscribe({
      next: (data) => {
        this.suppliers = data;
        console.log('✅ Suppliers loaded:', data.length);
      },
      error: (err) => {
        console.error('❌ Error loading suppliers:', err);
      }
    });
  }

  loadMaterials(): void {
    this.isLoading = true;
    this.error = null;

    const request$ = this.showLowStockOnly
      ? this.materialsService.getLowStockMaterials()
      : this.materialsService.getAllRawMaterials();

    request$.subscribe({
      next: (data) => {
        console.log('✅ Raw materials loaded successfully:', data);
        this.materials = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('❌ Error loading raw materials:', err);
        this.error = err.message || 'Impossible de charger les matières premières. Veuillez réessayer.';
        this.isLoading = false;
      }
    });
  }

  toggleLowStockFilter(): void {
    this.showLowStockOnly = !this.showLowStockOnly;
    this.loadMaterials();
  }

  openCreateForm(): void {
    this.isEditMode = false;
    this.currentMaterial = this.getEmptyMaterial();
    this.selectedSupplierIds = [];
    this.showForm = true;
  }

  openEditForm(material: RawMaterial): void {
    this.isEditMode = true;
    this.currentMaterial = { ...material };
    // Load current suppliers for this material
    this.loadCurrentSuppliers(material);
    this.showForm = true;
  }

  loadCurrentSuppliers(material: RawMaterial): void {
    this.selectedSupplierIds = [];

    if (material.suppliers && material.suppliers.length > 0) {
      // Match supplier names to supplier IDs
      material.suppliers.forEach(supplierName => {
        const supplier = this.suppliers.find(s => s.name === supplierName);
        if (supplier && supplier.idSupplier) {
          this.selectedSupplierIds.push(supplier.idSupplier);
        }
      });
      console.log('📋 Loaded current suppliers:', this.selectedSupplierIds);
    }
  }

  closeForm(): void {
    this.showForm = false;
    this.currentMaterial = this.getEmptyMaterial();
    this.selectedSupplierIds = [];
    this.error = null;
  }

  saveData(): void {
    if (this.isEditMode) {
      this.updateMaterial();
    } else {
      this.createMaterial();
    }
  }

  createMaterial(): void {
    this.isLoading = true;
    this.error = null;

    // Create a copy without the ID
    const materialToCreate = { ...this.currentMaterial };
    delete (materialToCreate as any).idRawMaterial;

    this.materialsService.createRawMaterial(materialToCreate as RawMaterial).subscribe({
      next: (created) => {
        console.log('✅ Raw material created:', created);

        // If suppliers were selected, add them to the material
        if (this.selectedSupplierIds.length > 0 && created.idRawMaterial) {
          this.addSuppliersToMaterial(created.idRawMaterial, this.selectedSupplierIds);
        } else {
          this.materials.push(created);
          this.closeForm();
          this.isLoading = false;
          alert('Matière première créée avec succès!');
        }
      },
      error: (err) => {
        this.error = err.message || 'Échec de la création de la matière première';
        this.isLoading = false;
        console.error('❌ Error creating raw material:', err);
        alert(this.error);
      }
    });
  }

  addSuppliersToMaterial(materialId: number, supplierIds: number[]): void {
    let completed = 0;
    const total = supplierIds.length;

    supplierIds.forEach(supplierId => {
      this.materialsService.addSupplierToMaterial(materialId, supplierId).subscribe({
        next: (response) => {
          console.log(`✅ Supplier ${supplierId} added to material ${materialId}:`, response);
          completed++;

          if (completed === total) {
            // All suppliers added, reload materials to get updated data
            this.loadMaterials();
            this.closeForm();
            this.isLoading = false;
            alert('Matière première créée avec succès avec les fournisseurs!');
          }
        },
        error: (err) => {
          console.error(`❌ Error adding supplier ${supplierId}:`, err);
          completed++;

          if (completed === total) {
            this.loadMaterials();
            this.closeForm();
            this.isLoading = false;
            alert('Matière première créée, mais certains fournisseurs n\'ont pas pu être ajoutés.');
          }
        }
      });
    });
  }

  toggleSupplierSelection(supplierId: number): void {
    const index = this.selectedSupplierIds.indexOf(supplierId);
    if (index > -1) {
      this.selectedSupplierIds.splice(index, 1);
    } else {
      this.selectedSupplierIds.push(supplierId);
    }
  }

  isSupplierSelected(supplierId: number): boolean {
    return this.selectedSupplierIds.includes(supplierId);
  }

  updateMaterial(): void {
    if (!this.currentMaterial.idRawMaterial) {
      console.error('❌ Cannot update material without ID');
      alert('Erreur: ID de la matière première manquant');
      return;
    }

    this.isLoading = true;
    this.error = null;

    this.materialsService.updateRawMaterial(this.currentMaterial.idRawMaterial, this.currentMaterial).subscribe({
      next: (updated) => {
        console.log('✅ Raw material updated:', updated);

        // Update suppliers if they changed
        this.updateMaterialSuppliers(updated);
      },
      error: (err) => {
        this.error = err.message || 'Échec de la mise à jour de la matière première';
        this.isLoading = false;
        console.error('❌ Error updating raw material:', err);
        alert(this.error);
      }
    });
  }

  updateMaterialSuppliers(material: RawMaterial): void {
    const materialId = material.idRawMaterial!;

    // Get current supplier IDs from the material
    const currentSupplierIds: number[] = [];
    if (material.suppliers && material.suppliers.length > 0) {
      material.suppliers.forEach(supplierName => {
        const supplier = this.suppliers.find(s => s.name === supplierName);
        if (supplier && supplier.idSupplier) {
          currentSupplierIds.push(supplier.idSupplier);
        }
      });
    }

    // Find suppliers to remove (in current but not in selected)
    const suppliersToRemove = currentSupplierIds.filter(id => !this.selectedSupplierIds.includes(id));

    // Find suppliers to add (in selected but not in current)
    const suppliersToAdd = this.selectedSupplierIds.filter(id => !currentSupplierIds.includes(id));

    console.log('🔄 Suppliers to remove:', suppliersToRemove);
    console.log('➕ Suppliers to add:', suppliersToAdd);

    // If no changes, just finish
    if (suppliersToRemove.length === 0 && suppliersToAdd.length === 0) {
      const index = this.materials.findIndex(m => m.idRawMaterial === material.idRawMaterial);
      if (index !== -1) {
        this.materials[index] = material;
      }
      this.closeForm();
      this.isLoading = false;
      alert('Matière première mise à jour avec succès!');
      return;
    }

    // Remove old suppliers then add new ones
    this.removeSuppliers(materialId, suppliersToRemove, () => {
      this.addSuppliers(materialId, suppliersToAdd, () => {
        // Reload materials to get updated supplier list
        this.loadMaterials();
        this.closeForm();
        this.isLoading = false;
        alert('Matière première et fournisseurs mis à jour avec succès!');
      });
    });
  }

  removeSuppliers(materialId: number, supplierIds: number[], onComplete: () => void): void {
    if (supplierIds.length === 0) {
      onComplete();
      return;
    }

    let removed = 0;
    supplierIds.forEach(supplierId => {
      this.materialsService.removeSupplierFromMaterial(materialId, supplierId).subscribe({
        next: (response) => {
          console.log(`✅ Supplier ${supplierId} removed from material ${materialId}`);
          removed++;
          if (removed === supplierIds.length) {
            onComplete();
          }
        },
        error: (err) => {
          console.error(`❌ Error removing supplier ${supplierId}:`, err);
          removed++;
          if (removed === supplierIds.length) {
            onComplete();
          }
        }
      });
    });
  }

  addSuppliers(materialId: number, supplierIds: number[], onComplete: () => void): void {
    if (supplierIds.length === 0) {
      onComplete();
      return;
    }

    let added = 0;
    supplierIds.forEach(supplierId => {
      this.materialsService.addSupplierToMaterial(materialId, supplierId).subscribe({
        next: (response) => {
          console.log(`✅ Supplier ${supplierId} added to material ${materialId}`);
          added++;
          if (added === supplierIds.length) {
            onComplete();
          }
        },
        error: (err) => {
          console.error(`❌ Error adding supplier ${supplierId}:`, err);
          added++;
          if (added === supplierIds.length) {
            onComplete();
          }
        }
      });
    });
  }

  deleteMaterial(id: number): void {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette matière première?')) {
      return;
    }

    this.isLoading = true;
    this.error = null;

    this.materialsService.deleteRawMaterial(id).subscribe({
      next: () => {
        console.log('✅ Raw material deleted:', id);
        this.materials = this.materials.filter(m => m.idRawMaterial !== id);
        this.isLoading = false;
        alert('Matière première supprimée avec succès!');
      },
      error: (err) => {
        this.error = err.message || 'Échec de la suppression de la matière première';
        this.isLoading = false;
        console.error('❌ Error deleting raw material:', err);
        alert(this.error);
      }
    });
  }

  private getEmptyMaterial(): RawMaterial {
    return {
      name: '',
      stock: 0,
      minStock: 0,
      unit: '',
      suppliers: []
    };
  }
}

