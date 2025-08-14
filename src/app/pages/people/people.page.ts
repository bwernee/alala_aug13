import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-people',
  templateUrl: './people.page.html',
  styleUrls: ['./people.page.scss'],
  standalone: false
})
export class PeoplePage implements OnInit {
  peopleCards: any[] = [];
  currentCard: any = null;
  currentIndex: number = 0;
  isPatientMode: boolean = false;

  currentAudio: HTMLAudioElement | null = null;
  isPlaying: boolean = false;
  currentTime: number = 0;
  duration: number = 0;

  constructor(private modalCtrl: ModalController) {}

  ngOnInit() {
    this.loadPatientMode();
    this.peopleCards = this.getCards();
    if (this.peopleCards.length > 0) this.setCard(0);
  }

  private getCards(): any[] {
    return JSON.parse(localStorage.getItem('peopleCards') || '[]');
  }

  loadPatientMode() {
    const patientMode = localStorage.getItem('patientMode');
    this.isPatientMode = patientMode === 'true';
  }

  setCard(index: number) {
    if (this.peopleCards.length > 0) {
      this.currentIndex = (index + this.peopleCards.length) % this.peopleCards.length;
      this.currentCard = this.peopleCards[this.currentIndex];
      this.buildPlayer(this.currentCard.audio, Number(this.currentCard?.duration) || 0);
    } else {
      this.currentCard = null;
      this.stopAudio();
    }
  }

  nextCard() { this.setCard(this.currentIndex + 1); }
  prevCard() { this.setCard(this.currentIndex - 1); }

  // Build the player without any duration tricks on the live element
  private buildPlayer(src?: string, storedDuration?: number) {
    this.stopAudio();

    if (!src) {
      this.duration = 0;
      return;
    }

    this.currentAudio = new Audio(src);
    this.currentAudio.preload = 'metadata';
    this.isPlaying = false;
    this.currentTime = 0;

    // Use stored duration if provided (from Add page)
    this.duration = storedDuration || 0;

    // If card didn't have duration (older cards), adopt metadata when it arrives — but NEVER seek
    this.currentAudio.addEventListener('loadedmetadata', () => {
      if ((!isFinite(this.duration) || this.duration === 0) && isFinite(this.currentAudio!.duration) && this.currentAudio!.duration > 0) {
        this.duration = this.currentAudio!.duration;
      }
    });

    this.currentAudio.addEventListener('timeupdate', () => {
      this.currentTime = this.currentAudio?.currentTime || 0;
    });

    this.currentAudio.addEventListener('ended', () => {
      this.isPlaying = false;
    });
  }

  toggleAudio() {
    if (!this.currentAudio) return;
    if (this.isPlaying) {
      this.currentAudio.pause();
      this.isPlaying = false;
    } else {
      this.currentAudio.play()
        .then(() => this.isPlaying = true)
        .catch(err => {
          console.error('Audio play failed:', err);
          this.isPlaying = false;
        });
    }
  }

  stopAudio() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio.src = '';
      this.currentAudio = null;
    }
    this.isPlaying = false;
    this.currentTime = 0;
    this.duration = 0;
  }

  seekAudio(event: any) {
    if (!this.currentAudio) return;
    const t = Number(event.detail.value ?? 0);
    if (isFinite(t)) {
      this.currentAudio.currentTime = t;
      this.currentTime = this.currentAudio.currentTime;
    }
  }

  formatTime(time: number): string {
    if (!isFinite(time) || isNaN(time) || time < 0) return '0:00';
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  }

  async openAddFlashcardModal() {
    const modal = await this.modalCtrl.create({
      component: (await import('../../add-flashcard/add-flashcard.page')).AddFlashcardPage,
    });

    const { data } = await modal.present().then(() => modal.onDidDismiss());

    if (data?.card) {
      // Ensure the saved duration is present
      if (typeof data.card.duration !== 'number') data.card.duration = 0;

      const list = JSON.parse(localStorage.getItem('peopleCards') || '[]');
      list.push(data.card);
      localStorage.setItem('peopleCards', JSON.stringify(list));

      this.peopleCards = list;
      this.setCard(this.peopleCards.length - 1);
    }
  }

  deleteCurrentCard() {
    if (this.peopleCards.length === 0) return;

    this.peopleCards.splice(this.currentIndex, 1);
    localStorage.setItem('peopleCards', JSON.stringify(this.peopleCards));

    if (this.peopleCards.length > 0) {
      this.setCard(this.currentIndex % this.peopleCards.length);
    } else {
      this.currentCard = null;
      this.stopAudio();
    }
  }
}
