import { Component, ViewChild, ElementRef } from '@angular/core';
import { Platform } from '@ionic/angular';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { FilePicker } from '@capawesome/capacitor-file-picker';
import { ModalController } from '@ionic/angular';
import { MediaService } from '../services/media.service';

@Component({
  selector: 'app-add-flashcard',
  templateUrl: './add-flashcard.page.html',
  styleUrls: ['./add-flashcard.page.scss'],
  standalone: false,
})
export class AddFlashcardPage {
  name: string = '';
  image: string | null = null;
  audio: string | null = null;
  isRecording: boolean = false;
  category: string | null = null;
  
  // Audio playback properties
  isPlaying: boolean = false;
  currentTime: number = 0;
  audioDuration: number = 0;
  recordingTime: string = '00:00';
  private recordingInterval: any;
  private recordingStartTime: number = 0;
  
  @ViewChild('audioPlayer', { static: false }) audioPlayer!: ElementRef<HTMLAudioElement>;

  constructor(
    private platform: Platform, 
    private modalCtrl: ModalController,
    public mediaService: MediaService
  ) {}

  closeModal() {
    this.modalCtrl.dismiss();
  }

  async takePhoto() {
    try {
      const imageData = await this.mediaService.takePhoto();
      // Ensure the image data is properly stored
      this.image = imageData;
      console.log('Photo taken successfully, image set:', !!this.image);
    } catch (err) {
      console.error('Taking photo failed', err);
      alert('Failed to take a photo.');
    }
  }

  async selectImage() {
    try {
      const imageData = await this.mediaService.chooseFromGallery();
      // Ensure the image data is properly stored
      this.image = imageData;
      console.log('Image selected successfully, image set:', !!this.image);
    } catch (err) {
      console.error('Image selection failed', err);
      alert('Failed to select image.');
    }
  }

  async selectAudio() {
    try {
      const result = await FilePicker.pickFiles({
        types: ['audio/*'],
      });

      if (result.files.length > 0) {
        const file = result.files[0];
        this.audio = file.blob ? URL.createObjectURL(file.blob) : null;
      } else {
        alert('No audio selected.');
      }
    } catch (err) {
      console.error('Audio selection cancelled or failed', err);
      alert('Audio selection failed or was cancelled.');
    }
  }

  async recordAudio() {
    if (this.isRecording) {
      // Stop recording
      try {
        console.log('Stopping recording...');
        clearInterval(this.recordingInterval);
        
        const audioUrl = await this.mediaService.stopRecording();
        
        // Update UI state
        this.isRecording = false;
        this.recordingTime = '00:00';
        this.audio = audioUrl;
        
        console.log('Recording stopped successfully, audio URL:', this.audio);
        
        // Auto-load the audio for preview
        setTimeout(() => {
          if (this.audioPlayer) {
            this.onAudioLoaded();
          }
        }, 200);
        
      } catch (err) {
        console.error('Stop recording failed', err);
        alert('Failed to stop recording.');
        this.isRecording = false;
        clearInterval(this.recordingInterval);
        this.recordingTime = '00:00';
      }
    } else {
      // Start recording
      try {
        console.log('Starting recording...');
        this.isRecording = true;
        this.audio = null; // Clear previous audio
        this.isPlaying = false; // Reset playback state
        this.currentTime = 0;
        this.audioDuration = 0;
        this.recordingStartTime = Date.now();
        
        // Start timer
        this.recordingInterval = setInterval(() => {
          const elapsed = Math.floor((Date.now() - this.recordingStartTime) / 1000);
          const minutes = Math.floor(elapsed / 60);
          const seconds = elapsed % 60;
          this.recordingTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
        
        // Start recording (don't await - let it run in background)
        this.mediaService.recordAudio()
          .catch((err) => {
            console.error('Recording failed', err);
            alert('Failed to record audio. Please check microphone permissions.');
            this.isRecording = false;
            clearInterval(this.recordingInterval);
            this.recordingTime = '00:00';
          });
          
      } catch (err) {
        console.error('Recording failed', err);
        alert('Failed to record audio. Please check microphone permissions.');
        this.isRecording = false;
        clearInterval(this.recordingInterval);
        this.recordingTime = '00:00';
      }
    }
  }

  startNewRecording() {
    // Clear current audio and start fresh recording
    this.audio = null;
    this.isPlaying = false;
    this.currentTime = 0;
    this.audioDuration = 0;
    this.recordAudio();
  }

  togglePlayback() {
    if (!this.audioPlayer) return;
    
    const audio = this.audioPlayer.nativeElement;
    
    if (this.isPlaying) {
      audio.pause();
      this.isPlaying = false;
    } else {
      audio.play().then(() => {
        this.isPlaying = true;
      }).catch((error) => {
        console.error('Audio play failed:', error);
        this.isPlaying = false;
      });
    }
  }

  seekAudio(event: any) {
    if (this.audioPlayer) {
      this.audioPlayer.nativeElement.currentTime = event.detail.value;
    }
  }

  onAudioLoaded() {
    if (this.audioPlayer) {
      this.audioDuration = this.audioPlayer.nativeElement.duration || 0;
      console.log('Audio loaded, duration:', this.audioDuration);
    }
  }

  onTimeUpdate() {
    if (this.audioPlayer) {
      this.currentTime = this.audioPlayer.nativeElement.currentTime || 0;
    }
  }

  onAudioEnded() {
    this.isPlaying = false;
    this.currentTime = 0;
    if (this.audioPlayer) {
      this.audioPlayer.nativeElement.currentTime = 0;
    }
  }

  onAudioPause() {
    this.isPlaying = false;
  }

  onAudioPlay() {
    this.isPlaying = true;
  }

  removeAudio() {
    this.audio = null;
    this.isPlaying = false;
    this.currentTime = 0;
    this.audioDuration = 0;
  }

  formatTime(time: number): string {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  saveFlashcard() {
    console.log('Saving flashcard - Name:', this.name, 'Image:', !!this.image, 'Audio:', !!this.audio);
    
    if (!this.name || !this.image) {
      alert('Please enter a name and select a photo.');
      return;
    }

    const newCard = {
      label: this.name,
      image: this.image,
      audio: this.audio || null,
    };

    console.log('New card created:', newCard);

    // Determine which category to save to
    const category = this.category || 'people'; // default to people if not specified
    const storageKey = category + 'Cards';
    
    const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');
    existing.push(newCard);
    localStorage.setItem(storageKey, JSON.stringify(existing));

    console.log('Card saved to localStorage with key:', storageKey);
    this.modalCtrl.dismiss(newCard);
  }
}
