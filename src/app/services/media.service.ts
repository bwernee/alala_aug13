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
  private stream: MediaStream | null = null;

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
          this.stream = await navigator.mediaDevices.getUserMedia({ 
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              sampleRate: 44100
            } 
          });
          
          this.mediaRecorder = new MediaRecorder(this.stream, {
            mimeType: 'audio/webm;codecs=opus'
          });
          
          this.audioChunks = [];
          this.isRecording = true;
          
          this.mediaRecorder.ondataavailable = (event) => {
            console.log('Data available, size:', event.data.size);
            if (event.data.size > 0) {
              this.audioChunks.push(event.data);
            }
          };

          this.mediaRecorder.onerror = (event) => {
            console.error('MediaRecorder error:', event);
            this.cleanup();
            reject(event);
          };

          console.log('Starting MediaRecorder...');
          this.mediaRecorder.start(1000);
          
          // Don't resolve here - let stopRecording() handle it
        }
        
      } catch (error) {
        console.error('Failed to start recording:', error);
        this.cleanup();
        reject(error);
      }
    });
  }

  async stopRecording(): Promise<string> {
    return new Promise((resolve, reject) => {
      console.log('stopRecording called, isRecording:', this.isRecording);
      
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
          console.log('Stopping web recording...');
          
          // Set up the stop handler
          this.mediaRecorder.onstop = () => {
            console.log('MediaRecorder stopped, audioChunks length:', this.audioChunks.length);
            
            if (this.audioChunks.length === 0) {
              reject(new Error('No audio data recorded'));
              return;
            }
            
            const blob = new Blob(this.audioChunks, { type: 'audio/webm' });
            const audioUrl = URL.createObjectURL(blob);
            
            console.log('Audio blob created, URL:', audioUrl);
            
            // Save to localStorage for persistence
            const reader = new FileReader();
            reader.onload = () => {
              const base64 = reader.result as string;
              const timestamp = new Date().getTime();
              localStorage.setItem(`voice_recording_${timestamp}`, base64);
              console.log('Audio saved to localStorage');
            };
            reader.readAsDataURL(blob);
            
            this.cleanup();
            resolve(audioUrl);
          };
          
          this.mediaRecorder.stop();
        } else {
          console.error('MediaRecorder state:', this.mediaRecorder?.state);
          reject(new Error('No active recording or invalid state'));
        }
      }
    });
  }

  private cleanup() {
    this.isRecording = false;
    this.audioChunks = [];
    
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    
    if (this.mediaRecorder) {
      this.mediaRecorder = null;
    }
  }

  isCurrentlyRecording(): boolean {
    return this.isRecording;
  }
}