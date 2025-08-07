import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ModalController } from '@ionic/angular';
import { FirebaseService } from '../../services/firebase.service';
import { ProgressPage } from '../progress/progress.page';

interface GameCard {
  id: string;
  label: string;
  image: string;
  category: string;
}

@Component({
  selector: 'app-category-match',
  templateUrl: './category-match.page.html',
  styleUrls: ['./category-match.page.scss'],
  standalone: false
})
export class CategoryMatchPage implements OnInit {
  gameCards: GameCard[] = [];
  currentCard: GameCard | null = null;
  selectedCategory: string = '';
  currentQuestion: number = 1;
  totalQuestions: number = 10;
  correctAnswers: number = 0;
  gameStarted: boolean = false;
  startTime: number = 0;
  showResult: boolean = false;
  showGameComplete: boolean = false;
  isCorrect: boolean = false;
  
  categories = [
    { name: 'people', icon: '👨‍👩‍👧‍👦', color: '#ff6b6b' },
    { name: 'places', icon: '🏡', color: '#4ecdc4' },
    { name: 'objects', icon: '🧸', color: '#feca57' }
  ];

  constructor(
    private router: Router,
    private modalCtrl: ModalController,
    private firebaseService: FirebaseService
  ) { }

  ngOnInit() {
    this.loadAllCards();
    this.startGame();
  }

  loadAllCards() {
    const peopleCards = JSON.parse(localStorage.getItem('peopleCards') || '[]');
    const placesCards = JSON.parse(localStorage.getItem('placesCards') || '[]');
    const objectsCards = JSON.parse(localStorage.getItem('objectsCards') || '[]');
    
    // Add category property to each card
    const categorizedCards = [
      ...peopleCards.map((card: any) => ({ ...card, category: 'people' })),
      ...placesCards.map((card: any) => ({ ...card, category: 'places' })),
      ...objectsCards.map((card: any) => ({ ...card, category: 'objects' }))
    ];
    
    this.gameCards = categorizedCards;
  }

  startGame() {
    if (this.gameCards.length < 3) {
      return;
    }
    
    // Check if we have cards in all three categories
    const hasAllCategories = ['people', 'places', 'objects'].every(category => 
      this.gameCards.some(card => card.category === category)
    );
    
    if (!hasAllCategories) {
      return;
    }
    
    this.gameStarted = true;
    this.startTime = Date.now();
    this.nextQuestion();
  }

  nextQuestion() {
    if (this.currentQuestion > this.totalQuestions) {
      this.endGame();
      return;
    }

    this.currentCard = this.gameCards[Math.floor(Math.random() * this.gameCards.length)];
    this.selectedCategory = '';
  }

  async selectCategory(categoryName: string) {
    this.selectedCategory = categoryName;
    this.isCorrect = this.currentCard?.category === categoryName;
    
    if (this.isCorrect) {
      this.correctAnswers++;
    }
    
    this.showResult = true;
  }

  continueGame() {
    this.showResult = false;
    this.currentQuestion++;
    
    if (this.currentQuestion > this.totalQuestions) {
      this.endGame();
    } else {
      this.nextQuestion();
    }
  }

  async endGame() {
    const endTime = Date.now();
    const totalTime = Math.round((endTime - this.startTime) / 1000);
    
    const gameSession = {
      timestamp: Date.now(),
      category: 'category-match',
      totalQuestions: this.totalQuestions,
      correctAnswers: this.correctAnswers,
      totalTime: totalTime,
      skipped: this.totalQuestions - this.correctAnswers,
      accuracy: Math.round((this.correctAnswers / this.totalQuestions) * 100)
    };

    // Save to Firebase
    await ProgressPage.saveGameSession(this.firebaseService, gameSession);

    this.showGameComplete = true;
  }

  getEncouragingMessage(): string {
    const accuracy = this.getAccuracyPercentage();
    
    if (accuracy >= 90) {
      return 'Outstanding! Your memory skills are amazing!';
    } else if (accuracy >= 80) {
      return 'Excellent work! You\'re doing great!';
    } else if (accuracy >= 70) {
      return 'Good job! Keep practicing and you\'ll improve!';
    } else if (accuracy >= 60) {
      return 'Nice effort! Every practice session helps!';
    } else {
      return 'Great start! Practice makes perfect!';
    }
  }

  getEncouragingIcon(): string {
    const accuracy = this.getAccuracyPercentage();
    
    if (accuracy >= 90) return '🌟';
    if (accuracy >= 80) return '🎉';
    if (accuracy >= 70) return '💪';
    if (accuracy >= 60) return '🌱';
    return '💙';
  }

  finishGame() {
    this.router.navigate(['/home']);
  }

  playAgain() {
    // Reset game state
    this.currentQuestion = 1;
    this.correctAnswers = 0;
    this.showGameComplete = false;
    this.showResult = false;
    this.selectedCategory = '';
    this.currentCard = null;
    
    // Start new game
    this.startGame();
  }

  getCategoryIcon(categoryName: string): string {
    const category = this.categories.find(c => c.name === categoryName);
    return category?.icon || '❓';
  }

  getCategoryColor(categoryName: string): string {
    const category = this.categories.find(c => c.name === categoryName);
    return category?.color || '#666';
  }

  getAccuracyPercentage(): number {
    return Math.round((this.correctAnswers / this.totalQuestions) * 100);
  }

  goHome() {
    this.router.navigate(['/home']);
  }
}
