import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false
})
export class HomePage implements OnInit {  
  username: string = '';  
  role: string = '';  

  categories = [
    { label: 'Videos', icon: '🎥', color: 'primary', link: '/videos', span: 2 },
    { label: 'People', icon: '🧍', color: 'tertiary', link: '/people' },
    { label: 'Pets', icon: '🐾', color: 'success', link: '/pets' },
    { label: 'Places', icon: '🏠', color: 'warning', link: '/places' },
    { label: 'Daily Items', icon: '🧴', color: 'light', link: '/daily' },
  ];

  get categoryRows() {
    const rows: any[][] = [];
    let currentRow: any[] = [];

    this.categories.forEach((category, index) => {
      if (category.span === 2) {
        currentRow.push(category);
        rows.push(currentRow);
        currentRow = [];
      } else {
        if (currentRow.length === 2) {
          rows.push(currentRow);
          currentRow = [];
        }
        currentRow.push(category);
      }
    });

    if (currentRow.length) {
      rows.push(currentRow);
    }

    return rows;
  }

  ngOnInit() {
    this.username = localStorage.getItem('username') || 'Guest';  
    this.role = localStorage.getItem('role') || 'non-patient'; 

    if (this.role === 'non-patient') {
      this.router.navigate(['/home']);
    }
  }

  addCategory() {
    const count = this.categories.length + 1;
    const newCategory = {
      label: `Extra ${count}`,
      icon: '✨',
      color: 'medium',
      link: `/extra${count}`,
      span: 1,  
    };
    this.categories.push(newCategory);
  }

  constructor(private router: Router) {}
}
