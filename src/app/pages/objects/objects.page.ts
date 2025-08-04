import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-objects',
  templateUrl: './objects.page.html',
  styleUrls: ['./objects.page.scss'],
  standalone: false
})
export class ObjectsPage implements OnInit {
  objectsCards: any[] = [];
  currentCard: any = null;
  currentIndex: number = 0;

  currentAudio: HTMLAudioElement | null = null;
  isPlaying: boolean = false;
  currentTime: number = 0;
  duration: number = 0;

  constructor(private modalCtrl: ModalController) {}

  ngOnInit() {
    this.loadCards();
    if (this.objectsCards.length > 0) {
      this.setCard(0);
    }
  }

  loadCards() {
    this.objectsCards = JSON.parse(localStorage.getItem('objectsCards') || '[]');
  }

  setCard(index: number) {
    if (this.objectsCards.length > 0) {
      this.currentIndex = (index + this.objectsCards.length) % this.objectsCards.length;
      this.currentCard = this.objectsCards[this.currentIndex];
    } else {
      this.currentCard = null;
    }
    this.stopAudio();
  }

  nextCard() {
    this.setCard(this.currentIndex + 1);
  }

  prevCard() {
    this.setCard(this.currentIndex - 1);
  }

  async openAddFlashcardModal() {
    const modal = await this.modalCtrl.create({
      component: (await import('../../add-flashcard/add-flashcard.page')).AddFlashcardPage,
      componentProps: {
        category: 'objects'
      }
    });

    modal.onDidDismiss().then((result) => {
      if (result.data) {
        const newCard = result.data;
        this.objectsCards.push(newCard);
        localStorage.setItem('objectsCards', JSON.stringify(this.objectsCards));
        this.setCard(this.objectsCards.length - 1);
      }
    });

    await modal.present();
  }

  deleteCurrentCard() {
    if (this.objectsCards.length === 0) return;

    this.objectsCards.splice(this.currentIndex, 1);
    localStorage.setItem('objectsCards', JSON.stringify(this.objectsCards));

    if (this.objectsCards.length > 0) {
      this.setCard(this.currentIndex % this.objectsCards.length);
    } else {
      this.currentCard = null;
    }
    this.stopAudio();
  }

  toggleAudio() {
    if (!this.currentCard?.audio) return;

    if (this.currentAudio && !this.currentAudio.paused) {
      this.stopAudio();
    } else {
      this.playAudio();
    }
  }

  playAudio() {
    if (!this.currentCard?.audio) return;

    this.stopAudio();
    this.currentAudio = new Audio(this.currentCard.audio);
    this.currentAudio.play();
    this.isPlaying = true;

    this.currentAudio.addEventListener('ended', () => {
      this.isPlaying = false;
    });

    this.currentAudio.addEventListener('timeupdate', () => {
      this.currentTime = this.currentAudio?.currentTime || 0;
      this.duration = this.currentAudio?.duration || 0;
    });
  }

  stopAudio() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.isPlaying = false;
    }
  }

  seekAudio(event: any) {
    if (this.currentAudio) {
      this.currentAudio.currentTime = event.detail.value;
    }
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}