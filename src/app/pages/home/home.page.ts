import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: false
})
export class HomePage implements OnInit {
  username: string = 'Friend';
  isPatientMode: boolean = false;

  ngOnInit() {
    this.loadUserData();
    this.loadPatientMode();
  }

  loadUserData() {
    const userData = localStorage.getItem('userData');
    if (userData) {
      const user = JSON.parse(userData);
      this.username = user.name || 'Friend';
    }
  }

  loadPatientMode() {
    const patientMode = localStorage.getItem('patientMode');
    this.isPatientMode = patientMode === 'true';
  }

  togglePatientMode() {
    this.isPatientMode = !this.isPatientMode;
    localStorage.setItem('patientMode', this.isPatientMode.toString());
    
    if (this.isPatientMode) {
      // Show confirmation
      alert('Patient Mode activated. Edit functions are now disabled for safety.');
    }
  }
}