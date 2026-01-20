import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavBarComponent } from '../shared/components/nav-bar/nav-bar.component';
import { AuthService } from '../shared/components/services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavBarComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  standalone: true
})
export class AppComponent implements OnInit {
  title = 'AngularTest';

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    // If user is already logged in (has token), start automatic token refresh
    if (this.authService.isAuthenticated()) {
      console.log('👤 User already logged in, starting token refresh');
      this.authService.startTokenRefresh();
    }
  }
}
