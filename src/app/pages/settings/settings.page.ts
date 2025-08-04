import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import * as QRCode from 'qrcode';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
  standalone: false
})
export class SettingsPage implements OnInit {
  userData: any = {};
  qrCodeData: string = '';
  qrCodeImage: string = '';
  showQRCode: boolean = false;

  constructor(private router: Router) {}

  ngOnInit() {
    this.loadUserData();
    this.generateQRData();
  }

  loadUserData() {
    const stored = localStorage.getItem('userData');
    if (stored) {
      this.userData = JSON.parse(stored);
    }
  }

  async generateQRData() {
    // Create patient profile data for QR code
    const patientProfile = {
      name: this.userData.name || 'Patient',
      email: this.userData.email || '',
      patientId: this.generatePatientId(),
      appName: 'Memory Care App',
      type: 'patient-profile'
    };
    
    this.qrCodeData = JSON.stringify(patientProfile);
    
    // Generate QR code image
    try {
      this.qrCodeImage = await QRCode.toDataURL(this.qrCodeData, {
        width: 256,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
    } catch (error) {
      console.error('Error generating QR code:', error);
    }
  }

  generatePatientId(): string {
    return 'PAT-' + Date.now().toString(36).toUpperCase();
  }

  toggleQRCode() {
    this.showQRCode = !this.showQRCode;
  }

  logout() {
    localStorage.removeItem('userLoggedIn');
    localStorage.removeItem('userEmail');
    this.router.navigate(['/login']);
  }

  clearAllData() {
    if (confirm('Are you sure you want to clear all flashcard data? This cannot be undone.')) {
      localStorage.removeItem('peopleCards');
      localStorage.removeItem('placesCards');
      localStorage.removeItem('objectsCards');
      localStorage.removeItem('gameSessions');
      alert('All data cleared successfully');
    }
  }
}



