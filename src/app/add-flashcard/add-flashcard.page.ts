import { Component } from '@angular/core';
import { Platform } from '@ionic/angular';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { FilePicker } from '@capawesome/capacitor-file-picker';
import { ModalController } from '@ionic/angular';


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

  constructor(private platform: Platform , private modalCtrl: ModalController) {}

closeModal() {
  this.modalCtrl.dismiss();
}

  async takePhoto() {
    try {
      const photo = await Camera.getPhoto({
        quality: 80,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      });

      this.image = photo.dataUrl!;
    } catch (err) {
      console.error('Taking photo failed', err);
      alert('Failed to take a photo.');
    }
  }

  async selectImage() {
    try {
      const image = await Camera.getPhoto({
        quality: 80,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos,
      });

      this.image = image.dataUrl!;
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

  recordAudio() {
    alert('Audio recording not implemented yet. You can choose from file instead.');
    // Optional: You can integrate native audio recorder plugins if needed
  }

saveFlashcard() {
  if (!this.name || !this.image) {
    alert('Please enter a name and select a photo.');
    return;
  }

  const newCard = {
    label: this.name,
    image: this.image,
    audio: this.audio || null, // optional audio
  };

  const existing = JSON.parse(localStorage.getItem('peopleCards') || '[]');
  existing.push(newCard);
  localStorage.setItem('peopleCards', JSON.stringify(existing));

  this.modalCtrl.dismiss(newCard); // CLOSE MODAL AND PASS DATA TO PEOPLE PAGE
}
  }

  






