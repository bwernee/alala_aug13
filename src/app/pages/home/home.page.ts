import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: false
})
export class HomePage implements OnInit {
  isPatientMode: boolean = false;

  constructor(private router: Router) { }

  ngOnInit() {
    // Check if patient mode is enabled
    this.isPatientMode = localStorage.getItem('patientMode') === 'true';
  }

  navigateToGame(gameType: string) {
    switch(gameType) {
      case 'name-that-memory':
        this.router.navigate(['/name-that-memory-select']);
        break;
      case 'category-match':
        this.router.navigate(['/category-match']);
        break;
      case 'memory-matching':
        this.router.navigate(['/memory-matching']);
        break;
      case 'color-sequence':
        this.router.navigate(['/color-sequence']);
        break;
      default:
        console.log('Game not implemented yet:', gameType);
    }
  }

  togglePatientMode() {
    this.isPatientMode = !this.isPatientMode;
    localStorage.setItem('patientMode', this.isPatientMode.toString());
  }
}
