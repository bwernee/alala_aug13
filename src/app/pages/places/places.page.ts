import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-places',
  templateUrl: './places.page.html',
  styleUrls: ['./places.page.scss'],
  standalone: false
})
export class PlacesPage implements OnInit {
  placesCards: any[] = [];
  currentCard: any = null;
  currentIndex: number = 0;

  currentAudio: HTMLAudioElement | null = null;
  isPlaying: boolean = false;
  currentTime: number = 0;
  duration: number = 0;

  constructor(private modalCtrl: ModalController) {}

  ngOnInit() {
    this.loadCards();
    if (this.placesCards.length > 0) {
      this.setCard(0);
    }
  }

  loadCards() {
    this.placesCards = JSON.parse(localStorage.getItem('placesCards') || '[]');
  }

  setCard(index: number) {
    if (this.placesCards.length > 0) {
      this.currentIndex = (index + this.placesCards.length) % this.placesCards.length;
      this.currentCard = this.placesCards[this.currentIndex];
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
        category: 'places'
      }
    });

    modal.onDidDismiss().then((result) => {
      if (result.data) {
        const newCard = result.data;
        this.placesCards.push(newCard);
        localStorage.setItem('placesCards', JSON.stringify(this.placesCards));
        this.setCard(this.placesCards.length - 1);
      }
    });

    await modal.present();
  }

  deleteCurrentCard() {
    if (this.placesCards.length === 0) return;

    this.placesCards.splice(this.currentIndex, 1);
    localStorage.setItem('placesCards', JSON.stringify(this.placesCards));

    if (this.placesCards.length > 0) {
      this.setCard(this.currentIndex % this.placesCards.length);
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