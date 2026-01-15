import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { UserService } from '../../../../../shared/components/services/user.service';
import { UserResponseDTO, Role } from '../../../../../core/models/user.model';

@Component({
  selector: 'app-user-list',
  imports: [CommonModule],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.css'
})
export class UserListComponent implements OnInit {
  users: UserResponseDTO[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  constructor(
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.userService.getAllUsers().subscribe({
      next: (data) => {
        this.users = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading users:', error);
        this.errorMessage = 'Failed to load users. Please try again.';
        this.isLoading = false;
      }
    });
  }

  deleteUser(id: number, email: string): void {
    if (confirm(`Are you sure you want to delete user: ${email}?`)) {
      this.userService.deleteUser(id).subscribe({
        next: () => {
          this.successMessage = 'User deleted successfully';
          this.loadUsers(); // Reload the list
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (error) => {
          console.error('Error deleting user:', error);
          this.errorMessage = 'Failed to delete user. Please try again.';
          setTimeout(() => this.errorMessage = '', 3000);
        }
      });
    }
  }

  editUser(id: number): void {
    this.router.navigate(['/admin/users/edit', id]);
  }

  createNewUser(): void {
    this.router.navigate(['/admin/users/new']);
  }

  getRoleBadgeClass(role: Role): string {
    switch (role) {
      case Role.ADMIN:
        return 'bg-red-100 text-red-800 border-red-300';
      case Role.CHEF_PRODUCTION:
      case Role.SUPERVISEUR_PRODUCTION:
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case Role.GESTIONNAIRE_APPROVISIONNEMENT:
      case Role.RESPONSABLE_ACHATS:
        return 'bg-green-100 text-green-800 border-green-300';
      case Role.SUPERVISEUR_LOGISTIQUE:
      case Role.RESPONSABLE_LOGISTIQUE:
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case Role.SUPERVISEUR_LIVRAISONS:
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case Role.GESTIONNAIRE_COMMERCIAL:
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case Role.PLANIFICATEUR:
        return 'bg-indigo-100 text-indigo-800 border-indigo-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  }
}
