import { Injectable } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';

declare var Media: any;

@Injectable({ providedIn: 'root' })
export class MediaService {
  private mediaRec: any;
  private fileName: string = '';
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: BlobPart[] = [];
  private isRecording: boolean = false;

  constructor() {}

  async takePhoto(): Promise<string> {
    const image = await Camera.getPhoto({
      quality: 80,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Camera
    });
    return image.dataUrl!;
  }

  async chooseFromGallery(): Promise<string> {
    const image = await Camera.getPhoto({
      quality: 80,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Photos
    });
    return image.dataUrl!;
  }

  async recordAudio(): Promise<string> {
    if (this.isRecording) {
      throw new Error('Already recording');
    }

    return new Promise(async (resolve, reject) => {
      try {
        if (Capacitor.isNativePlatform()) {
          // Native platform recording
          this.fileName = 'voice_recording_' + new Date().getTime() + '.m4a';
          const filePath = this.fileName;
          
          this.mediaRec = new Media(filePath,
            () => {
              console.log('Recording success');
              this.isRecording = false;
              resolve(filePath);
            },
            (error: any) => {
              console.error('Recording error:', error);
              this.isRecording = false;
              reject(error);
            }
          );
          
          this.mediaRec.startRecord();
          this.isRecording = true;
          
        } else {
          // Web platform recording
          const stream = await navigator.mediaDevices.getUserMedia({ 
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              sampleRate: 44100
            } 
          });
          
          this.mediaRecorder = new MediaRecorder(stream, {
            mimeType: 'audio/webm;codecs=opus'
          });
          
          this.audioChunks = [];
          this.isRecording = true;
          
          this.mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
              this.audioChunks.push(event.data);
            }
          };

          this.mediaRecorder.onstop = () => {
            const blob = new Blob(this.audioChunks, { type: 'audio/webm' });
            const audioUrl = URL.createObjectURL(blob);
            
            // Save to localStorage for persistence
            const reader = new FileReader();
            reader.onload = () => {
              const base64 = reader.result as string;
              const timestamp = new Date().getTime();
              localStorage.setItem(`voice_recording_${timestamp}`, base64);
              this.isRecording = false;
              resolve(audioUrl);
            };
            reader.readAsDataURL(blob);
            
            // Stop all tracks
            stream.getTracks().forEach(track => track.stop());
          };

          this.mediaRecorder.onerror = (event) => {
            console.error('MediaRecorder error:', event);
            stream.getTracks().forEach(track => track.stop());
            this.isRecording = false;
            reject(event);
          };

          this.mediaRecorder.start(1000);
        }
        
      } catch (error) {
        console.error('Failed to start recording:', error);
        this.isRecording = false;
        reject(error);
      }
    });
  }

  async stopRecording(): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!this.isRecording) {
        reject(new Error('Not currently recording'));
        return;
      }

      if (Capacitor.isNativePlatform()) {
        if (this.mediaRec) {
          this.mediaRec.stopRecord();
          this.mediaRec.release();
          const filePath = this.fileName;
          this.isRecording = false;
          resolve(filePath);
        } else {
          reject(new Error('No active recording'));
        }
      } else {
        if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
          // Create a promise that resolves when recording stops
          this.mediaRecorder.addEventListener('stop', () => {
            // The onstop handler will call resolve
          }, { once: true });
          
          this.mediaRecorder.stop();
        } else {
          reject(new Error('No active recording'));
        }
      }
    });
  }

  isCurrentlyRecording(): boolean {
    return this.isRecording;
  }
}
