import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalController } from '@ionic/angular';
import { FirebaseService } from '../../services/firebase.service';
import { ProgressPage } from '../progress/progress.page';

interface Particle {
  x: number;
  y: number;
  emoji: string;
  delay: number;
}

interface FloatingScore {
  x: number;
  y: number;
  text: string;
  isCorrect: boolean;
}

@Component({
  selector: 'app-name-that-memory',
  templateUrl: './name-that-memory.page.html',
  styleUrls: ['./name-that-memory.page.scss'],
  standalone: false
})
export class NameThatMemoryPage implements OnInit {
  category: string = '';
  cards: any[] = [];
  currentCard: any = null;
  options: any[] = [];
  selectedAnswer: string = '';
  showResult: boolean = false;
  isCorrect: boolean = false;
  currentQuestion: number = 1;
  correctAnswers: number = 0;
  
  // Add missing properties
  totalQuestions: number = 10;
  totalTime: number = 0;
  skippedQuestions: number = 0;
  startTime: number = 0;
  
  // Game Effects
  cardFlipIn: boolean = false;
  imageZoomIn: boolean = false;
  optionsSlideIn: boolean = false;
  particles: Particle[] = [];
  floatingScores: FloatingScore[] = [];
  comboCount: number = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private modalCtrl: ModalController,
    private firebaseService: FirebaseService
  ) { }

  async ngOnInit() {
    this.category = this.route.snapshot.paramMap.get('category') || '';
    this.startTime = Date.now(); // Start timing
    await this.loadCards();
    if (this.cards.length >= 2) {
      this.startNewQuestion();
    }
  }

  initializeParticles() {
    this.particles = [];
  }

  async loadCards() {
    try {
      const storedCards = localStorage.getItem(this.category);
      if (storedCards) {
        this.cards = JSON.parse(storedCards);
      } else {
        this.cards = [];
      }
    } catch (error) {
      console.error('Error loading cards:', error);
      this.cards = [];
    }
  }

  startNewQuestion() {
    this.imageZoomIn = true;
    setTimeout(() => this.imageZoomIn = false, 300);
    
    this.currentCard = this.cards[Math.floor(Math.random() * this.cards.length)];
    this.options = [this.currentCard];
    
    while (this.options.length < 2) {
      const randomCard = this.cards[Math.floor(Math.random() * this.cards.length)];
      if (!this.options.find(option => option.label === randomCard.label)) {
        this.options.push(randomCard);
      }
    }
    
    this.options = this.shuffleArray(this.options);
  }

  shuffleArray(array: any[]): any[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  selectAnswer(answer: string) {
    this.selectedAnswer = answer;
    this.isCorrect = answer === this.currentCard.label;
    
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
      this.startNewQuestion();
    }
  }

  skipCard() {
    this.selectedAnswer = 'skipped';
    this.skippedQuestions++;
    this.continueGame();
  }

  goHome() {
    this.router.navigate(['/flashcard-games']);
  }

  getShapeForIndex(index: number): string {
    const shapes = ['🔺', '🔶', '🔵', '⭐'];
    return shapes[index % shapes.length];
  }

  async endGame() {
    const endTime = Date.now();
    this.totalTime = Math.round((endTime - this.startTime) / 1000);
    
    await this.saveGameSession();
    this.router.navigate(['/flashcard-games']);
  }

  async saveGameSession() {
    const gameSession = {
      timestamp: Date.now(),
      category: this.category,
      totalQuestions: this.totalQuestions,
      correctAnswers: this.correctAnswers,
      totalTime: this.totalTime,
      skipped: this.skippedQuestions,
      accuracy: Math.round((this.correctAnswers / this.totalQuestions) * 100)
    };

    await ProgressPage.saveGameSession(this.firebaseService, gameSession);
  }

  async onGameComplete() {
    await this.saveGameSession();
    // ... rest of completion logic
  }
}

@Component({
  selector: 'app-feedback-modal',
  template: `
    <div class="feedback-modal-content">
      <div class="feedback-icon" [class.correct]="isCorrect" [class.wrong]="!isCorrect">
        <ion-icon [name]="isCorrect ? 'checkmark-circle' : 'heart'"></ion-icon>
      </div>
      
      <div class="feedback-message">
        <h2 *ngIf="isCorrect">Great job! 🎉</h2>
        <h2 *ngIf="!isCorrect">That's okay! 💙</h2>
        
        <p *ngIf="!isCorrect" class="correct-answer">
          The correct answer is: <strong>{{ correctAnswer }}</strong>
        </p>
        
        <p class="encouragement">
          {{ getEncouragementMessage() }}
        </p>
      </div>
      
      <ion-button expand="block" color="primary" (click)="continue()">
        Next Question
      </ion-button>
    </div>
  `,
  standalone: false
})
export class FeedbackModalComponent {
  isCorrect: boolean = false;
  correctAnswer: string = '';
  category: string = '';

  constructor(private modalCtrl: ModalController) {}

  getEncouragementMessage(): string {
    if (this.isCorrect) {
      const messages = [
        "You're doing wonderfully!",
        "Your memory is working great!",
        "Keep up the excellent work!",
        "You remembered perfectly!"
      ];
      return messages[Math.floor(Math.random() * messages.length)];
    } else {
      const messages = [
        "Every try helps your memory grow stronger!",
        "Learning takes time, and you're doing great!",
        "Each attempt makes you better!",
        "You're making wonderful progress!"
      ];
      return messages[Math.floor(Math.random() * messages.length)];
    }
  }

  continue() {
    this.modalCtrl.dismiss();
 
 }
}















