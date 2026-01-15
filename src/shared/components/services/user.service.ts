import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../core/config/environment';
import { UserApi } from '../../../api/user.api';
import { UserRequestDTO, UserResponseDTO } from '../../../core/models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = `${environment.apiUrl}${UserApi.BASE}`;

  constructor(private http: HttpClient) {}

  /**
   * Get all users
   * @returns Observable with list of users
   */
  getAllUsers(): Observable<UserResponseDTO[]> {
    return this.http.get<UserResponseDTO[]>(`${this.apiUrl}`);
  }

  /**
   * Get user by ID
   * @param id - User ID
   * @returns Observable with user data
   */
  getUserById(id: number): Observable<UserResponseDTO> {
    return this.http.get<UserResponseDTO>(`${this.apiUrl}/${id}`);
  }

  /**
   * Get user by email
   * @param email - User email address
   * @returns Observable with user data
   */
  getUserByEmail(email: string): Observable<UserResponseDTO> {
    const params = new HttpParams().set('email', email);
    return this.http.get<UserResponseDTO>(`${this.apiUrl}/email`, { params });
  }

  /**
   * Create new user (Admin only)
   * @param user - User data
   * @returns Observable with created user
   */
  createUser(user: UserRequestDTO): Observable<UserResponseDTO> {
    return this.http.post<UserResponseDTO>(`${this.apiUrl}`, user);
  }

  /**
   * Register new user (Public endpoint)
   * @param user - User registration data
   * @returns Observable with created user
   */
  registerUser(user: UserRequestDTO): Observable<UserResponseDTO> {
    return this.http.post<UserResponseDTO>(`${this.apiUrl}/register`, user);
  }

  /**
   * Update user
   * @param id - User ID
   * @param user - Updated user data
   * @returns Observable with updated user
   */
  updateUser(id: number, user: UserRequestDTO): Observable<UserResponseDTO> {
    return this.http.put<UserResponseDTO>(`${this.apiUrl}/${id}`, user);
  }

  /**
   * Delete user
   * @param id - User ID
   * @returns Observable with success message
   */
  deleteUser(id: number): Observable<string> {
    return this.http.delete<string>(`${this.apiUrl}/${id}`);
  }
}

