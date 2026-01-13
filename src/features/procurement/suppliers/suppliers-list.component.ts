import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SuppliersService } from '../../../shared/components/services/suppliers.service';
import { Supplier } from '../../../core/models/approvisionnement.model';

@Component({
  selector: 'app-suppliers-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './suppliers-list.component.html',
  styleUrls: ['./suppliers-list.component.css']
})

export class SuppliersListComponent implements OnInit {
  suppliers: Supplier[] = [];
  isLoading = false;
  error: string | null = null;

  // Form data
  showForm = false;
  isEditMode = false;
  currentSupplier: Supplier = this.getEmptySupplier();

  constructor(private suppliersService: SuppliersService) {}

  ngOnInit(): void {
    console.log('🚀 Component Initialized');
    console.log('📍 API URL:', this.suppliersService['apiUrl']);
    this.loadSuppliers();
  }

  loadSuppliers(): void {
    this.isLoading = true;
    this.error = null;

    this.suppliersService.getAllSuppliers().subscribe({
      next: (data) => {
        console.log('✅ Suppliers loaded successfully:', data);
        this.suppliers = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('❌ Error loading suppliers:', err);
        this.error = err.message || 'Impossible de charger les fournisseurs. Veuillez réessayer.';
        this.isLoading = false;
      }
    });
  }

  openCreateForm(): void {
    this.isEditMode = false;
    this.currentSupplier = this.getEmptySupplier();
    this.showForm = true;
  }

  openEditForm(supplier: Supplier): void {
    this.isEditMode = true;
    this.currentSupplier = { ...supplier };
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.currentSupplier = this.getEmptySupplier();
  }

  saveSupplier(): void {
    if (this.isEditMode) {
      this.updateSupplier();
    } else {
      this.createSupplier();
    }
  }

  createSupplier(): void {
    this.isLoading = true;
    this.error = null;

    // Create a copy without the ID (or with undefined ID) for new suppliers
    const supplierToCreate = { ...this.currentSupplier };
    delete (supplierToCreate as any).idSupplier; // Remove the ID field entirely

    this.suppliersService.createSupplier(supplierToCreate as Supplier).subscribe({
      next: (created) => {
        console.log('✅ Supplier created:', created);
        this.suppliers.push(created);
        this.closeForm();
        this.isLoading = false;
        alert('Fournisseur créé avec succès!');
      },
      error: (err) => {
        this.error = err.message || 'Échec de la création du fournisseur';
        this.isLoading = false;
        console.error('❌ Error creating supplier:', err);
        alert(this.error);
      }
    });
  }

  updateSupplier(): void {
    if (!this.currentSupplier.idSupplier) {
      console.error('❌ Cannot update supplier without ID');
      alert('Erreur: ID du fournisseur manquant');
      return;
    }

    this.isLoading = true;
    this.error = null;

    this.suppliersService.updateSupplier(this.currentSupplier.idSupplier, this.currentSupplier).subscribe({
      next: (updated) => {
        console.log('✅ Supplier updated:', updated);
        const index = this.suppliers.findIndex(s => s.idSupplier === updated.idSupplier);
        if (index !== -1) {
          this.suppliers[index] = updated;
        }
        this.closeForm();
        this.isLoading = false;
        alert('Fournisseur mis à jour avec succès!');
      },
      error: (err) => {
        this.error = err.message || 'Échec de la mise à jour du fournisseur';
        this.isLoading = false;
        console.error('❌ Error updating supplier:', err);
        alert(this.error);
      }
    });
  }

  deleteSupplier(id: number): void {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce fournisseur?')) {
      return;
    }

    this.isLoading = true;
    this.error = null;

    this.suppliersService.deleteSupplier(id).subscribe({
      next: () => {
        console.log('✅ Supplier deleted:', id);
        this.suppliers = this.suppliers.filter(s => s.idSupplier !== id);
        this.isLoading = false;
        alert('Fournisseur supprimé avec succès!');
      },
      error: (err) => {
        this.error = err.message || 'Échec de la suppression du fournisseur';
        this.isLoading = false;
        console.error('❌ Error deleting supplier:', err);
        alert(this.error);
      }
    });
  }

  private getEmptySupplier(): Supplier {
    return {
      name: '',
      contact: '',
      rating: 0,
      leadTime: 0
    };
  }
}

