import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BomService } from '../../../shared/components/services/bom.service';
import { ProductService } from '../../../shared/components/services/product.service';
import { RawMaterialsService } from '../../../shared/components/services/raw-materials.service';
import { Bom } from '../../../core/models/production.module';
import { ProductResponseDTO } from '../../../core/models/production.module';
import { RawMaterial } from '../../../core/models/approvisionnement.model';

@Component({
  selector: 'app-bom',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bom.component.html',
  styleUrl: './bom.component.css'
})
export class BomComponent implements OnInit {
  boms: Bom[] = [];
  products: ProductResponseDTO[] = [];
  materials: RawMaterial[] = [];
  isLoading = false;
  error: string | null = null;
  materialsRestricted = false; // Track if user can't access raw materials

  // Form data
  showForm = false;
  isEditMode = false;
  currentBom: Bom = this.getEmptyBom();

  // Filter
  filterProductId: number | null = null;
  filterMaterialId: number | null = null;

  constructor(
    private bomService: BomService,
    private productService: ProductService,
    private materialService: RawMaterialsService
  ) {}

  ngOnInit(): void {
    console.log('🚀 BOM Component Initialized');
    this.loadBOMs();
    // Load products and materials for the form dropdowns
    // These are optional since the BOM DTO includes productName and materialName
    this.loadProducts();
    this.loadMaterials();
  }

  loadBOMs(): void {
    this.isLoading = true;
    this.error = null;

    this.bomService.getAllBOMs().subscribe({
      next: (data) => {
        this.boms = data;
        console.log('✅ BOMs loaded:', data.length);
        this.isLoading = false;
      },
      error: (err) => {
        console.error('❌ Error loading BOMs:', err);
        this.error = 'Failed to load bill of materials. Please try again.';
        this.isLoading = false;
      }
    });
  }

  loadProducts(): void {
    this.productService.getAllProducts().subscribe({
      next: (data) => {
        this.products = data;
        console.log('✅ Products loaded:', data.length);
      },
      error: (err) => {
        console.error('❌ Error loading products:', err);
      }
    });
  }

  loadMaterials(): void {
    this.materialService.getAllRawMaterials().subscribe({
      next: (data) => {
        this.materials = data;
        this.materialsRestricted = false;
        console.log('✅ Materials loaded:', data.length);
      },
      error: (err) => {
        console.error('⚠️ Could not load materials:', err);
        // For users without raw materials access (e.g., SUPERVISEUR_PRODUCTION),
        // we'll just leave the materials array empty and they can still work with BOMs
        if (err.status === 403) {
          console.log('ℹ️ Raw materials access restricted for your role');
          this.materials = [];
          this.materialsRestricted = true;
        } else {
          console.error('❌ Error loading materials:', err);
        }
      }
    });
  }

  get filteredBoms(): Bom[] {
    return this.boms.filter(bom => {
      if (this.filterProductId && bom.product_id !== this.filterProductId) {
        return false;
      }
      if (this.filterMaterialId && bom.material_id !== this.filterMaterialId) {
        return false;
      }
      return true;
    });
  }

  getProductName(productId: number, bom?: Bom): string {
    // First try to use the productName from the BOM DTO (if backend provides it)
    if (bom && bom.productName) {
      return bom.productName;
    }
    // Fallback to finding product in the products array
    const product = this.products.find(p => p.idProduct === productId);
    return product ? product.name : `Product #${productId}`;
  }

  getMaterialName(materialId: number, bom?: Bom): string {
    // First try to use the materialName from the BOM DTO (if backend provides it)
    if (bom && bom.materialName) {
      return bom.materialName;
    }
    // Fallback to finding material in the materials array
    const material = this.materials.find(m => m.idRawMaterial === materialId);
    return material ? material.name : `Material #${materialId}`;
  }

  getMaterialUnit(materialId: number): string {
    const material = this.materials.find(m => m.idRawMaterial === materialId);
    return material ? material.unit : '';
  }

  openCreateForm(): void {
    this.isEditMode = false;
    this.currentBom = this.getEmptyBom();
    this.showForm = true;
  }

  openEditForm(bom: Bom): void {
    this.isEditMode = true;
    this.currentBom = { ...bom };
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.currentBom = this.getEmptyBom();
    this.error = null;
  }

  saveBom(): void {
    if (!this.validateBom()) {
      return;
    }

    this.isLoading = true;
    this.error = null;

    if (this.isEditMode && this.currentBom.idBOM) {
      this.bomService.updateBOM(this.currentBom.idBOM, this.currentBom).subscribe({
        next: (updated) => {
          console.log('✅ BOM updated:', updated);
          this.loadBOMs();
          this.closeForm();
          this.isLoading = false;
        },
        error: (err) => {
          console.error('❌ Error updating BOM:', err);
          this.error = 'Failed to update BOM. Please try again.';
          this.isLoading = false;
        }
      });
    } else {
      this.bomService.createBOM(this.currentBom).subscribe({
        next: (created) => {
          console.log('✅ BOM created:', created);
          this.loadBOMs();
          this.closeForm();
          this.isLoading = false;
        },
        error: (err) => {
          console.error('❌ Error creating BOM:', err);
          this.error = 'Failed to create BOM. Please try again.';
          this.isLoading = false;
        }
      });
    }
  }

  deleteBom(id: number): void {
    if (!confirm('Are you sure you want to delete this BOM entry?')) {
      return;
    }

    this.isLoading = true;
    this.error = null;

    this.bomService.deleteBOM(id).subscribe({
      next: () => {
        console.log('✅ BOM deleted:', id);
        this.loadBOMs();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('❌ Error deleting BOM:', err);
        this.error = 'Failed to delete BOM. Please try again.';
        this.isLoading = false;
      }
    });
  }

  clearFilters(): void {
    this.filterProductId = null;
    this.filterMaterialId = null;
  }

  private validateBom(): boolean {
    if (!this.currentBom.product_id) {
      this.error = 'Please select a product.';
      return false;
    }
    if (!this.currentBom.material_id) {
      this.error = 'Please select a material.';
      return false;
    }
    if (!this.currentBom.quantity || this.currentBom.quantity <= 0) {
      this.error = 'Please enter a valid quantity greater than 0.';
      return false;
    }
    return true;
  }

  private getEmptyBom(): Bom {
    return {
      product_id: 0,
      material_id: 0,
      quantity: 0
    };
  }
}

