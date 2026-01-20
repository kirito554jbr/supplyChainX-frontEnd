import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../services/product.service';
import { ProductDTO, ProductResponseDTO } from '../../../core/models/production.module';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css'
})
export class ProductsComponent implements OnInit {
  products: ProductDTO[] = [];
  filteredProducts: ProductDTO[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  // Form state
  showModal = false;
  isEditMode = false;
  currentProduct: ProductDTO = this.getEmptyProduct();

  // Search
  searchTerm = '';

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  /**
   * Load all products from the API
   */
  loadProducts(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.productService.getAllProducts().subscribe({
      next: (data) => {
        this.products = data;
        this.filteredProducts = data;
        this.isLoading = false;
        console.log('Products loaded:', data);
      },
      error: (error) => {
        this.errorMessage = 'Failed to load products: ' + error.message;
        this.isLoading = false;
        console.error('Error loading products:', error);
      }
    });
  }

  /**
   * Search products by name
   */
  searchProducts(): void {
    if (!this.searchTerm.trim()) {
      this.filteredProducts = this.products;
      return;
    }

    this.isLoading = true;
    this.productService.searchProducts(this.searchTerm).subscribe({
      next: (data) => {
        this.filteredProducts = data;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Search failed: ' + error.message;
        this.isLoading = false;
      }
    });
  }

  /**
   * Clear search and show all products
   */
  clearSearch(): void {
    this.searchTerm = '';
    this.filteredProducts = this.products;
  }

  /**
   * Open modal to create a new product
   */
  openCreateModal(): void {
    this.isEditMode = false;
    this.currentProduct = this.getEmptyProduct();
    this.showModal = true;
    this.clearMessages();
  }

  /**
   * Open modal to edit an existing product
   */
  openEditModal(product: ProductDTO): void {
    this.isEditMode = true;
    this.currentProduct = { ...product };
    this.showModal = true;
    this.clearMessages();
  }

  /**
   * Close the modal
   */
  closeModal(): void {
    this.showModal = false;
    this.currentProduct = this.getEmptyProduct();
  }

  /**
   * Save product (create or update)
   */
  saveProduct(): void {
    if (!this.validateProduct()) {
      return;
    }

    this.isLoading = true;

    if (this.isEditMode && this.currentProduct.idProduct) {
      // Update existing product
      this.productService.updateProduct(this.currentProduct.idProduct, this.currentProduct).subscribe({
        next: (response) => {
          this.successMessage = 'Product updated successfully!';
          this.loadProducts();
          this.closeModal();
          this.isLoading = false;
          this.clearMessagesAfterDelay();
        },
        error: (error) => {
          this.errorMessage = 'Failed to update product: ' + error.message;
          this.isLoading = false;
        }
      });
    } else {
      // Create new product
      this.productService.createProduct(this.currentProduct).subscribe({
        next: (response) => {
          this.successMessage = 'Product created successfully!';
          this.loadProducts();
          this.closeModal();
          this.isLoading = false;
          this.clearMessagesAfterDelay();
        },
        error: (error) => {
          this.errorMessage = 'Failed to create product: ' + error.message;
          this.isLoading = false;
        }
      });
    }
  }

  /**
   * Delete a product
   */
  deleteProduct(product: ProductDTO): void {
    if (!product.idProduct) return;

    if (!confirm(`Are you sure you want to delete "${product.name}"?`)) {
      return;
    }

    this.isLoading = true;
    this.productService.deleteProduct(product.idProduct).subscribe({
      next: () => {
        this.successMessage = 'Product deleted successfully!';
        this.loadProducts();
        this.isLoading = false;
        this.clearMessagesAfterDelay();
      },
      error: (error) => {
        this.errorMessage = 'Failed to delete product: ' + error.message;
        this.isLoading = false;
      }
    });
  }

  /**
   * Validate product form
   */
  private validateProduct(): boolean {
    if (!this.currentProduct.name.trim()) {
      this.errorMessage = 'Product name is required';
      return false;
    }
    if (this.currentProduct.productionTime <= 0) {
      this.errorMessage = 'Production time must be greater than 0';
      return false;
    }
    if (this.currentProduct.cost < 0) {
      this.errorMessage = 'Cost cannot be negative';
      return false;
    }
    if (this.currentProduct.stock < 0) {
      this.errorMessage = 'Stock cannot be negative';
      return false;
    }
    return true;
  }

  /**
   * Get empty product object
   */
  private getEmptyProduct(): ProductDTO {
    return {
      name: '',
      productionTime: 0,
      cost: 0,
      stock: 0,
      boms: []
    };
  }

  /**
   * Clear messages
   */
  private clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

  /**
   * Clear messages after delay
   */
  private clearMessagesAfterDelay(): void {
    setTimeout(() => {
      this.clearMessages();
    }, 3000);
  }
}
