import { Component, OnInit } from '@angular/core';
import { PeopleService } from '../../services/people.service';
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

  constructor(
    private peopleService: PeopleService,
    private modalCtrl: ModalController
  ) {}

  ngOnInit() {
    this.loadPatientMode();
    this.peopleCards = this.peopleService.getCards();
    if (this.peopleCards.length > 0) {
      this.setCard(0);
    }
  }

  loadPatientMode() {
    const patientMode = localStorage.getItem('patientMode');
    this.isPatientMode = patientMode === 'true';
  }

  setCard(index: number) {
    if (this.peopleCards.length > 0) {
      this.currentIndex = (index + this.peopleCards.length) % this.peopleCards.length;
      this.currentCard = this.peopleCards[this.currentIndex];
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

  toggleAudio() {
    if (!this.currentCard?.audio) return;

    if (!this.currentAudio) {
      this.currentAudio = new Audio(this.currentCard.audio);
      this.currentAudio.addEventListener('timeupdate', () => {
        this.currentTime = this.currentAudio?.currentTime || 0;
      });
      this.currentAudio.addEventListener('loadedmetadata', () => {
        this.duration = this.currentAudio?.duration || 0;
      });
      this.currentAudio.addEventListener('ended', () => {
        this.isPlaying = false;
      });
    }

    if (this.isPlaying) {
      this.currentAudio.pause();
    } else {
      this.currentAudio.play();
    }

    this.isPlaying = !this.isPlaying;
  }

  stopAudio() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
      this.isPlaying = false;
      this.currentTime = 0;
      this.duration = 0;
    }
  }

  seekAudio(event: any) {
    if (this.currentAudio) {
      this.currentAudio.currentTime = event.detail.value;
      this.currentTime = this.currentAudio.currentTime;
    }
  }

  formatTime(time: number): string {
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  }

  async openAddFlashcardModal() {
    const modal = await this.modalCtrl.create({
      component: (await import('../../add-flashcard/add-flashcard.page')).AddFlashcardPage,
    });

    modal.onDidDismiss().then((result) => {
      console.log('Modal dismissed with result:', result);
      if (result.data) {
        const newCard = result.data;
        console.log('Adding new card:', newCard);
        this.peopleCards.push(newCard);
        localStorage.setItem('peopleCards', JSON.stringify(this.peopleCards));
        this.setCard(this.peopleCards.length - 1);
      }
    });

    await modal.present();
  }

  deleteCurrentCard() {
    if (this.peopleCards.length === 0) return;

    this.peopleCards.splice(this.currentIndex, 1);
    localStorage.setItem('peopleCards', JSON.stringify(this.peopleCards));

    if (this.peopleCards.length > 0) {
      this.setCard(this.currentIndex % this.peopleCards.length);
    } else {
      this.currentCard = null;
    }

    this.stopAudio();
  }
}
