import { Component } from '@angular/core';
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
        this.audio = await this.mediaService.stopRecording();
        this.isRecording = false;
        console.log('Recording stopped, audio URL:', this.audio);
      } catch (err) {
        console.error('Stop recording failed', err);
        alert('Failed to stop recording.');
        this.isRecording = false;
      }
    } else {
      // Start recording
      try {
        // Check for microphone permission first
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('Media recording not supported');
        }

        this.isRecording = true;
        this.audio = null; // Clear previous audio
        
        // Start recording (this will not resolve until stopped)
        this.mediaService.recordAudio().catch((err) => {
          console.error('Recording failed', err);
          alert('Failed to record audio. Please check microphone permissions.');
          this.isRecording = false;
        });
        
      } catch (err) {
        console.error('Recording failed', err);
        alert('Failed to record audio. Please check microphone permissions.');
        this.isRecording = false;
      }
    }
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
