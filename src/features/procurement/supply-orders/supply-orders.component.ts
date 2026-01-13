import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SupplyOrderService } from '../../../shared/components/services/supply-order.service';
import { SuppliersService } from '../../../shared/components/services/suppliers.service';
import { RawMaterialsService } from '../../../shared/components/services/raw-materials.service';
import {
  SupplyOrderResponse,
  SupplyOrderRequest,
  StatusSupply,
  Supplier,
  RawMaterial,
  RawMaterialQuantity
} from '../../../core/models/approvisionnement.model';

@Component({
  selector: 'app-supply-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './supply-orders.component.html',
  styleUrl: './supply-orders.component.css'
})
export class SupplyOrdersComponent implements OnInit {
  orders: SupplyOrderResponse[] = [];
  suppliers: Supplier[] = [];
  rawMaterials: RawMaterial[] = [];

  isLoading = false;
  error: string | null = null;

  // Form data
  showForm = false;
  isEditMode = false;
  currentOrder: SupplyOrderRequest = this.getEmptyOrder();

  // For creating orders
  selectedMaterials: RawMaterialQuantity[] = [];

  // Status enum for template
  StatusSupply = StatusSupply;
  statusOptions = [
    { value: StatusSupply.EN_ATTENTE, label: 'En attente' },
    { value: StatusSupply.EN_COURS, label: 'En cours' },
    { value: StatusSupply.RECUE, label: 'Reçue' }
  ];

  constructor(
    private orderService: SupplyOrderService,
    private suppliersService: SuppliersService,
    private materialsService: RawMaterialsService
  ) {}

  ngOnInit(): void {
    console.log('🚀 Supply Orders Component Initialized');
    this.loadOrders();
    this.loadSuppliers();
    this.loadRawMaterials();
  }

  loadOrders(): void {
    this.isLoading = true;
    this.error = null;

    this.orderService.getAllSupplyOrders().subscribe({
      next: (data) => {
        console.log('✅ Supply orders loaded:', data);
        console.log('📊 First order:', data[0]);
        this.orders = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('❌ Error loading supply orders:', err);
        this.error = err.message || 'Impossible de charger les commandes.';
        this.isLoading = false;
      }
    });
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

  loadRawMaterials(): void {
    this.materialsService.getAllRawMaterials().subscribe({
      next: (data) => {
        this.rawMaterials = data;
        console.log('✅ Raw materials loaded:', data.length);
      },
      error: (err) => {
        console.error('❌ Error loading raw materials:', err);
      }
    });
  }

  openCreateForm(): void {
    this.isEditMode = false;
    this.currentOrder = this.getEmptyOrder();
    this.selectedMaterials = [];
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.currentOrder = this.getEmptyOrder();
    this.selectedMaterials = [];
    this.error = null;
  }

  addMaterial(): void {
    this.selectedMaterials.push({
      rawMaterialId: 0,
      quantity: 0
    });
  }

  removeMaterial(index: number): void {
    this.selectedMaterials.splice(index, 1);
  }

  createOrder(): void {
    // Validate
    if (!this.currentOrder.supplierId) {
      alert('Veuillez sélectionner un fournisseur');
      return;
    }

    if (this.selectedMaterials.length === 0) {
      alert('Veuillez ajouter au moins une matière première');
      return;
    }

    // Check all materials are selected
    for (const mat of this.selectedMaterials) {
      if (!mat.rawMaterialId || mat.quantity <= 0) {
        alert('Veuillez remplir tous les champs des matières premières');
        return;
      }
    }

    this.isLoading = true;
    this.error = null;

    const orderRequest: SupplyOrderRequest = {
      date: this.currentOrder.date || new Date().toISOString().split('T')[0],
      supplierId: this.currentOrder.supplierId,
      rawMaterials: this.selectedMaterials
    };

    console.log('📤 Sending order request:', orderRequest);

    this.orderService.createSupplyOrder(orderRequest).subscribe({
      next: (created) => {
        console.log('✅ Supply order created:', created);
        this.loadOrders(); // Reload to get updated list
        this.closeForm();
        this.isLoading = false;
        alert('Commande créée avec succès!');
      },
      error: (err) => {
        this.error = err.message || 'Échec de la création de la commande';
        this.isLoading = false;
        console.error('❌ Error creating order:', err);
        alert(this.error);
      }
    });
  }

  deleteOrder(id: number): void {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette commande?')) {
      return;
    }

    this.isLoading = true;
    this.error = null;

    this.orderService.deleteSupplyOrder(id).subscribe({
      next: () => {
        console.log('✅ Supply order deleted:', id);
        this.orders = this.orders.filter(o => o.id_order !== id);
        this.isLoading = false;
        alert('Commande supprimée avec succès!');
      },
      error: (err) => {
        this.error = err.message || 'Échec de la suppression de la commande';
        this.isLoading = false;
        console.error('❌ Error deleting order:', err);
        alert(this.error);
      }
    });
  }

  updateOrderStatus(orderId: number, newStatus: string): void {
    this.isLoading = true;
    this.error = null;

    // Cast string to StatusSupply enum
    const statusEnum = newStatus as StatusSupply;

    this.orderService.updateStatus(orderId, statusEnum).subscribe({
      next: (updated) => {
        console.log('✅ Order status updated:', updated);
        // Update the order in the list
        const index = this.orders.findIndex(o => o.id_order === orderId);
        if (index !== -1) {
          this.orders[index] = updated;
        }
        this.isLoading = false;

        if (statusEnum === StatusSupply.RECUE) {
          alert('Statut mis à jour! Les stocks des matières premières ont été augmentés automatiquement.');
        } else {
          alert('Statut mis à jour avec succès!');
        }
      },
      error: (err) => {
        this.error = err.message || 'Échec de la mise à jour du statut';
        this.isLoading = false;
        console.error('❌ Error updating status:', err);
        alert(this.error);
      }
    });
  }

  getStatusBadgeClass(status: string): string {
    const statusUpper = status?.toUpperCase();

    if (statusUpper === 'EN_ATTENTE' || statusUpper === 'PENDING') {
      return 'bg-yellow-100 text-yellow-800';
    } else if (statusUpper === 'EN_COURS' || statusUpper === 'IN_PROGRESS') {
      return 'bg-blue-100 text-blue-800';
    } else if (statusUpper === 'RECUE' || statusUpper === 'RECEIVED' || statusUpper === 'DELIVERED') {
      return 'bg-green-100 text-green-800';
    } else if (statusUpper === 'CANCELLED' || statusUpper === 'ANNULE') {
      return 'bg-red-100 text-red-800';
    } else {
      return 'bg-gray-100 text-gray-800';
    }
  }

  getStatusLabel(status: string): string {
    const statusUpper = status?.toUpperCase();

    if (statusUpper === 'EN_ATTENTE' || statusUpper === 'PENDING') {
      return 'En attente';
    } else if (statusUpper === 'EN_COURS' || statusUpper === 'IN_PROGRESS') {
      return 'En cours';
    } else if (statusUpper === 'RECUE' || statusUpper === 'RECEIVED') {
      return 'Reçue';
    } else if (statusUpper === 'DELIVERED' || statusUpper === 'LIVRE') {
      return 'Livrée';
    } else if (statusUpper === 'CANCELLED' || statusUpper === 'ANNULE') {
      return 'Annulée';
    } else {
      return status || 'Inconnu';
    }
  }

  private getEmptyOrder(): SupplyOrderRequest {
    return {
      date: new Date().toISOString().split('T')[0],
      supplierId: 0,
      rawMaterials: []
    };
  }
}

