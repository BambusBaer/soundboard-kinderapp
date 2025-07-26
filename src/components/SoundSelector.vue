<template>
  <ion-modal :is-open="isOpen" @did-dismiss="close">
    <ion-header>
      <ion-toolbar>
        <ion-title>Sound auswählen</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="close">Schließen</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="sound-selector">
        <div class="selected-button-info">
            <div class="selected-button-info-header">
                <h3>{{ selectedButton?.text }}</h3>
                <ion-button 
                fill="clear" 
                size="small"
                @click="openSoundNameDialog"
                class="edit-sound-name-btn"
                >
                <ion-icon :icon="create" slot="icon-only"></ion-icon>
            </ion-button>
        </div>
          <div class="current-sound-info">
            <span>Aktueller Sound: {{ getCurrentSoundName(selectedButton?.soundUrl) }}</span>
          </div>
          
          <!-- Volume Control -->
          <div class="volume-control" v-if="selectedButton">
            <div class="volume-label">
              <ion-icon :icon="volumeHigh" class="volume-icon"></ion-icon>
              <span>Lautstärke: {{ Math.round(volume * 100) }}%</span>
            </div>
            <ion-range 
              :value="volume * 100" 
              @ion-change="onVolumeChange"
              :min="0" 
              :max="100" 
              :step="5"
              class="volume-slider"
              color="primary"
            >
              <ion-icon slot="start" :icon="volumeLow"></ion-icon>
              <ion-icon slot="end" :icon="volumeHigh"></ion-icon>
            </ion-range>
          </div>
        </div>
        
        <!-- File Upload Section -->
        <div class="file-upload-section">
          <h4>Eigenen Sound hinzufügen</h4>
          <div class="file-input-container">
            <input 
              type="file" 
              ref="fileInput"
              accept="audio/*"
              @change="handleFileSelect"
              class="file-input"
            />
            <ion-button 
              fill="outline" 
              @click="triggerFileInput"
              class="upload-button"
            >
              <ion-icon :icon="cloudUpload" slot="start"></ion-icon>
              Datei auswählen
            </ion-button>
          </div>
          <p class="file-info">Unterstützte Formate: MP3, WAV, OGG, M4A</p>
        </div>
        
        <div class="sound-list">
          <div 
            v-for="sound in availableSounds" 
            :key="sound.id"
            class="sound-item"
            :class="{ 'selected': selectedButton?.soundUrl === sound.url }"
            @click="selectSound(sound)"
          >
            <div class="sound-item-content">
              <ion-icon :icon="sound.icon" class="sound-icon"></ion-icon>
              <div class="sound-info">
                <span class="sound-name">{{ sound.name }}</span>
                <span class="sound-duration">{{ sound.duration }}</span>
              </div>
              <ion-button 
                fill="clear" 
                size="small"
                @click.stop="previewSound(sound)"
              >
                <ion-icon :icon="play" slot="icon-only"></ion-icon>
              </ion-button>
            </div>
          </div>
          
          <!-- Custom Sounds -->
          <div 
            v-for="customSound in customSounds" 
            :key="customSound.id"
            class="sound-item custom-sound"
            :class="{ 'selected': selectedButton?.soundUrl === customSound.url }"
            @click="selectSound(customSound)"
          >
            <div class="sound-item-content">
              <ion-icon :icon="musicalNotes" class="sound-icon"></ion-icon>
              <div class="sound-info">
                <span class="sound-name">{{ customSound.name }}</span>
                <span class="sound-duration">{{ customSound.duration }}</span>
                <span class="sound-source">Eigener Sound</span>
              </div>
              <div class="sound-actions">
                <ion-button 
                  fill="clear" 
                  size="small"
                  @click.stop="previewSound(customSound)"
                >
                  <ion-icon :icon="play" slot="icon-only"></ion-icon>
                </ion-button>
                <ion-button 
                  fill="clear" 
                  size="small"
                  color="danger"
                  @click.stop="removeCustomSound(customSound)"
                >
                  <ion-icon :icon="trash" slot="icon-only"></ion-icon>
                </ion-button>
              </div>
            </div>
          </div>
        </div>
        
        <div class="sound-actions">
          <ion-button 
            fill="outline" 
            @click="close"
            class="cancel-button"
          >
            Abbrechen
          </ion-button>
          <ion-button 
            fill="solid" 
            @click="save"
            class="save-button"
          >
            Speichern
          </ion-button>
        </div>
      </div>
    </ion-content>
  </ion-modal>

  <!-- Sound Name Edit Dialog -->
  <ion-modal :is-open="showSoundNameDialog" @did-dismiss="closeSoundNameDialog">
    <ion-header>
      <ion-toolbar>
        <ion-title>Sound-Name bearbeiten</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="closeSoundNameDialog">Abbrechen</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="sound-name-dialog">
        <div class="dialog-content">
          <h4>Neuer Sound-Name</h4>
          <ion-input 
            v-model="newSoundName"
            placeholder="Sound-Name eingeben"
            class="sound-name-input"
            :value="getCurrentSoundName(selectedButton?.soundUrl)"
          ></ion-input>
          <div class="dialog-buttons">
            <ion-button 
              fill="outline" 
              @click="closeSoundNameDialog"
            >
              Abbrechen
            </ion-button>
            <ion-button 
              fill="solid" 
              @click="saveSoundName"
            >
              Speichern
            </ion-button>
          </div>
        </div>
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonInput, IonModal, IonRange, IonTitle, IonToolbar } from '@ionic/vue';
import { alarm, cloudUpload, create, musicalNotes, notifications, play, trash, volumeHigh, volumeLow, warning } from 'ionicons/icons';
import { ref } from 'vue';

interface Button {
  id: number;
  text: string;
  icon: any;
  isPressed: boolean;
  soundUrl?: string;
}

interface Sound {
  id: number;
  name: string;
  url: string;
  duration: string;
  icon: any;
  volume?: number;
}

interface Props {
  isOpen: boolean;
  selectedButton: Button | null;
}

interface Emits {
  (e: 'close'): void;
  (e: 'save', button: Button, sound: Sound): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// Verfügbare Sounds
const availableSounds: Sound[] = [
  { id: 1, name: 'Glocke', url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav', duration: '2s', icon: musicalNotes },
  { id: 2, name: 'Alarm', url: 'https://www.soundjay.com/misc/sounds/alarm-1.wav', duration: '3s', icon: alarm },
  { id: 3, name: 'Benachrichtigung', url: 'https://www.soundjay.com/misc/sounds/notification-1.wav', duration: '1s', icon: notifications },
  { id: 4, name: 'Warnung', url: 'https://www.soundjay.com/misc/sounds/warning-1.wav', duration: '2s', icon: warning },
  { id: 5, name: 'Glocke 2', url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav', duration: '2s', icon: musicalNotes },
  { id: 6, name: 'Alarm 2', url: 'https://www.soundjay.com/misc/sounds/alarm-1.wav', duration: '3s', icon: alarm }
];

const selectedSound = ref<Sound | null>(null);
const previewAudio = ref<HTMLAudioElement | null>(null);
const fileInput = ref<HTMLInputElement>();
const customSounds = ref<Sound[]>([]);
const volume = ref(0.7); // Default volume 70%
const showSoundNameDialog = ref(false);
const newSoundName = ref('');
let customSoundId = 1000; // Start ID für custom sounds

const close = () => {
  emit('close');
};

const selectSound = (sound: Sound) => {
  selectedSound.value = sound;
  // Setze Lautstärke auf die des ausgewählten Sounds oder Standard
  volume.value = sound.volume || 0.7;
};

const previewSound = (sound: Sound) => {
  if (previewAudio.value) {
    previewAudio.value.pause();
    previewAudio.value.currentTime = 0;
  }
  
  previewAudio.value = new Audio(sound.url);
  previewAudio.value.volume = 0.7;
  previewAudio.value.play().catch(error => {
    console.warn('Preview Audio konnte nicht abgespielt werden:', error);
  });
};

const save = () => {
  if (props.selectedButton && selectedSound.value) {
    // Füge Lautstärke zum Sound hinzu
    const soundWithVolume = {
      ...selectedSound.value,
      volume: volume.value
    };
    
    emit('save', props.selectedButton, soundWithVolume);
  }
  close();
};

const getCurrentSoundName = (soundUrl?: string) => {
  if (!soundUrl) return 'Kein Sound';
  
  // Prüfe zuerst custom sounds
  const customSound = customSounds.value.find(s => s.url === soundUrl);
  if (customSound) return customSound.name;
  
  // Dann verfügbare sounds
  const sound = availableSounds.find(s => s.url === soundUrl);
  return sound ? sound.name : 'Unbekannter Sound';
};

// File Upload Functions
const triggerFileInput = () => {
  fileInput.value?.click();
};

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  
  if (file) {
    // Prüfe Dateityp
    if (!file.type.startsWith('audio/')) {
      alert('Bitte wählen Sie eine Audio-Datei aus.');
      return;
    }
    
    // Prüfe Dateigröße (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('Datei ist zu groß. Maximale Größe: 10MB');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      
      // Erstelle custom sound
      const customSound: Sound = {
        id: customSoundId++,
        name: file.name.replace(/\.[^/.]+$/, ''), // Entferne Dateiendung
        url: url,
        duration: 'Unbekannt',
        icon: musicalNotes
      };
      
      // Versuche Duration zu ermitteln
      const audio = new Audio(url);
      audio.addEventListener('loadedmetadata', () => {
        customSound.duration = `${Math.round(audio.duration)}s`;
      });
      
      customSounds.value.push(customSound);
      console.log('Custom sound hinzugefügt:', customSound.name);
    };
    
    reader.readAsDataURL(file);
  }
  
  // Reset file input
  if (target) {
    target.value = '';
  }
};

const removeCustomSound = (sound: Sound) => {
  const index = customSounds.value.findIndex(s => s.id === sound.id);
  if (index > -1) {
    customSounds.value.splice(index, 1);
    console.log('Custom sound entfernt:', sound.name);
  }
};

const onVolumeChange = (event: CustomEvent) => {
  volume.value = event.detail.value / 100;
};

// Sound Name Dialog Functions
const openSoundNameDialog = () => {
  newSoundName.value = getCurrentSoundName(props.selectedButton?.soundUrl) || '';
  showSoundNameDialog.value = true;
};

const closeSoundNameDialog = () => {
  showSoundNameDialog.value = false;
  newSoundName.value = '';
};

const saveSoundName = () => {
  if (newSoundName.value.trim()) {
    // Hier würde man den Sound-Namen in der Datenbank oder im State speichern
    // Für jetzt zeigen wir nur eine Bestätigung
    console.log('Neuer Sound-Name gespeichert:', newSoundName.value);
    
    // Optional: Aktualisiere den Sound-Namen in der Liste
    // Das würde eine erweiterte Implementierung erfordern
    
    closeSoundNameDialog();
  }
};
</script>

<style scoped>
.sound-selector {
  padding: 20px;
  max-width: 600px;
  margin: 0 auto;
}

.selected-button-info {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
  border-radius: 15px;
  margin-bottom: 20px;
  text-align: center;
}

.selected-button-info h3 {
  margin: 0 0 10px 0;
  font-size: 18px;
  font-weight: 600;
}

.selected-button-info p {
  margin: 0;
  font-size: 14px;
  opacity: 0.9;
}

.volume-control {
  margin-top: 20px;
  padding: 20px;
  background: #f0f0f0;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
  width: 100%;
}

.volume-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #333;
}

.volume-icon {
  font-size: 20px;
  color: #667eea;
}

.volume-slider {
  --bar-background: #e0e0e0;
  --bar-background-active: #667eea;
  --bar-height: 8px;
  --bar-border-radius: 4px;
  --knob-size: 20px;
  --knob-background: #667eea;
  --knob-background-active: #667eea;
  --knob-border-radius: 50%;
  --knob-box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
  --knob-border-color: #667eea;
  --knob-border-color-active: #667eea;
  --knob-border-width: 2px;
  --knob-border-style: solid;
  width: 100%;
  max-width: 300px;
}

.button-name-edit {
  margin-top: 20px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 10px;
}

.button-name-edit h4 {
  margin: 0 0 15px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.name-input-container {
  display: flex;
  align-items: center;
  gap: 10px;
}

.name-input {
  flex: 1;
  --padding-start: 12px;
  --padding-end: 12px;
  --border-radius: 8px;
  --border-color: #e0e0e0;
  --border-style: solid;
  --border-width: 1px;
}

.reset-button {
  --color: #666;
  --border-color: #ddd;
  min-width: 100px;
}

.file-upload-section {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
}

.file-upload-section h4 {
  margin: 0 0 15px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.file-input-container {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 10px;
}

.file-input {
  display: none;
}

.upload-button {
  --color: #667eea;
  --border-color: #667eea;
}

.file-info {
  margin: 0;
  font-size: 12px;
  color: #666;
  font-style: italic;
}

.sound-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 30px;
}

.sound-item {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  padding: 15px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.sound-item:hover {
  border-color: #667eea;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
}

.sound-item.selected {
  border-color: #667eea;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.sound-item-content {
  display: flex;
  align-items: center;
  gap: 15px;
}

.sound-icon {
  font-size: 24px;
  color: #667eea;
  min-width: 24px;
}

.sound-item.selected .sound-icon {
  color: white;
}

.sound-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sound-name {
  font-weight: 600;
  font-size: 16px;
}

.sound-duration {
  font-size: 12px;
  opacity: 0.7;
}

.sound-source {
  font-size: 10px;
  color: #667eea;
  font-weight: 500;
}

.sound-item.selected .sound-duration,
.sound-item.selected .sound-source {
  opacity: 0.9;
}

.sound-actions {
  display: flex;
  gap: 5px;
}

.custom-sound {
  border-color: #28a745;
}

.custom-sound:hover {
  border-color: #28a745;
  box-shadow: 0 4px 12px rgba(40, 167, 69, 0.15);
}

.sound-actions {
  display: flex;
  gap: 15px;
  justify-content: center;
}

.cancel-button {
  --color: #666;
  --border-color: #ddd;
}

.save-button {
  --background: #667eea;
  --color: white;
}

.save-button:hover {
  --background: #5a6fd8;
}

/* Current Sound Info Styles */
.current-sound-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  margin: 10px 0;
}

.current-sound-info span {
  margin: 0;
  font-size: 14px;
  opacity: 0.9;
}

.edit-sound-name-btn:hover {
  --background: rgba(255, 255, 255, 0.3);
}

/* Sound Name Dialog Styles */
.sound-name-dialog {
  padding: 20px;
  max-width: 400px;
  margin: 0 auto;
}

.dialog-content {
  text-align: center;
}

.dialog-content h4 {
  margin: 0 0 20px 0;
  color: #333;
  font-size: 18px;
}

.sound-name-input {
  margin-bottom: 20px;
  --padding-start: 15px;
  --padding-end: 15px;
  --border-radius: 8px;
  --border-color: #ddd;
  --border-width: 2px;
}

.sound-name-input:focus-within {
  --border-color: #667eea;
}

.dialog-buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
}

.dialog-buttons ion-button {
  min-width: 100px;
}

.selected-button-info-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  margin-bottom: 10px;
}

.selected-button-info-header h3 {
  margin: 0;
  display: flex;
  align-items: center;
}

.edit-sound-name-btn {
  --color: white;
  --background: rgba(255, 255, 255, 0.2);
  --border-radius: 50%;
  --padding-start: 8px;
  --padding-end: 8px;
  min-width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style> 
