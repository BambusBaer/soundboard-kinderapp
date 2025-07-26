<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Soundboard</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true" ref="contentRef">
      <ion-header collapse="condense">
        <ion-toolbar>
          <ion-title size="large">Soundboard</ion-title>
        </ion-toolbar>
      </ion-header>

      <!-- Sound Selection Modal -->
      <SoundSelector 
        :is-open="showSoundSelector"
        :selected-button="selectedButton"
        @close="closeSoundSelector"
        @save="saveSoundSelection"
      />

      <div class="button-container" ref="containerRef" :style="swipeStyle">
        <SoundButton 
          v-for="button in currentPageButtons" 
          :key="button.id"
          :button="button"
          @click="handleButtonClick"
          @long-press="handleLongPress"
        />
      </div>

      <!-- Pagination -->
      <SoundPagination 
        :current-page="currentPage"
        :total-pages="totalPages"
        @previous="previousPage"
        @next="nextPage"
      />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import SoundButton from '@/components/SoundButton.vue';
import SoundPagination from '@/components/SoundPagination.vue';
import SoundSelector from '@/components/SoundSelector.vue';
import type { Button, Sound } from '@/types/soundboard';
import { Gesture, IonContent, IonHeader, IonPage, IonTitle, IonToolbar, createGesture } from '@ionic/vue';
import { pause, play, stop, volumeHigh } from 'ionicons/icons';
import { computed, onMounted, onUnmounted, ref } from 'vue';

// Alle Buttons (mehr als 6 für Demo)
const allButtons = ref<Button[]>([
  { id: 1, text: 'Sound 1', icon: play, isPressed: false, soundUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' },
  { id: 2, text: 'Sound 2', icon: pause, isPressed: false, soundUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' },
  { id: 3, text: 'Sound 3', icon: stop, isPressed: false, soundUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' },
  { id: 4, text: 'Sound 4', icon: volumeHigh, isPressed: false, soundUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' },
  { id: 5, text: 'Sound 5', icon: play, isPressed: false, soundUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' },
  { id: 6, text: 'Sound 6', icon: pause, isPressed: false, soundUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' },
  { id: 7, text: 'Sound 7', icon: stop, isPressed: false, soundUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' },
  { id: 8, text: 'Sound 8', icon: volumeHigh, isPressed: false, soundUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' },
  { id: 9, text: 'Sound 9', icon: play, isPressed: false, soundUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' },
  { id: 10, text: 'Sound 10', icon: pause, isPressed: false, soundUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' },
  { id: 11, text: 'Sound 11', icon: stop, isPressed: false, soundUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' },
  { id: 12, text: 'Sound 12', icon: volumeHigh, isPressed: false, soundUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' },
  { id: 13, text: 'Sound 13', icon: play, isPressed: false, soundUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' },
  { id: 14, text: 'Sound 14', icon: pause, isPressed: false, soundUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' },
  { id: 15, text: 'Sound 15', icon: stop, isPressed: false, soundUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' },
  { id: 16, text: 'Sound 16', icon: volumeHigh, isPressed: false, soundUrl: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' }
]);

// Sound Selector State
const showSoundSelector = ref(false);
const selectedButton = ref<Button | null>(null);

// Audio Management
const audioElements = ref<Map<number, HTMLAudioElement>>(new Map());

// Swipe Animation State
const swipeOffset = ref(0);
const isSwiping = ref(false);

// Computed style for swipe animation
const swipeStyle = computed(() => {
  if (!isSwiping.value) return {};
  
  return {
    transform: `translateX(${swipeOffset.value}px)`,
    transition: 'transform 0.3s ease-out'
  };
});

const currentPage = ref(1);
const buttonsPerPage = 6;
const contentRef = ref();
const containerRef = ref();
let gesture: Gesture | null = null;

// Berechne die Buttons für die aktuelle Seite
const currentPageButtons = computed(() => {
  const startIndex = (currentPage.value - 1) * buttonsPerPage;
  const endIndex = startIndex + buttonsPerPage;
  return allButtons.value.slice(startIndex, endIndex);
});

// Berechne die Gesamtanzahl der Seiten
const totalPages = computed(() => {
  return Math.ceil(allButtons.value.length / buttonsPerPage);
});

// Erstelle Audio-Elemente für alle Buttons
const createAudioElements = () => {
  allButtons.value.forEach(button => {
    if (button.soundUrl) {
      const audio = new Audio(button.soundUrl);
      audio.preload = 'auto';
      audio.volume = 0.7;
      audioElements.value.set(button.id, audio);
    }
  });
};

// Spiele Sound ab
const playSound = (buttonId: number) => {
  const audio = audioElements.value.get(buttonId);
  if (audio) {
    audioElements.value.forEach(audio => {
      audio.pause();
      audio.currentTime = 0;
    });
    
    // Setze Lautstärke basierend auf Button-Einstellung
    const button = allButtons.value.find(b => b.id === buttonId);
    if (button && button.volume !== undefined) {
      audio.volume = button.volume;
    } else {
      audio.volume = 0.7; // Standard-Lautstärke
    }
    
    audio.currentTime = 0;
    audio.play().catch(error => {
      console.warn('Audio konnte nicht abgespielt werden:', error);
    });
  }
};

// Event Handlers
const handleButtonClick = (button: Button) => {
  playSound(button.id);
  console.log(`Button ${button.text} clicked!`);
};

const handleLongPress = (button: Button) => {
  openSoundSelector(button);
};

const openSoundSelector = (button: Button) => {
  selectedButton.value = button;
  showSoundSelector.value = true;
};

const closeSoundSelector = () => {
  showSoundSelector.value = false;
  selectedButton.value = null;
};

const saveSoundSelection = (button: Button, sound: Sound) => {
  // Update button sound, volume and name
  button.soundUrl = sound.url;
  button.volume = sound.volume || 0.7;
  // Button name is already updated in the component
  
  // Update audio element
  const audio = new Audio(sound.url);
  audio.preload = 'auto';
  audio.volume = button.volume;
  audioElements.value.set(button.id, audio);
  
  console.log(`Sound für Button "${button.text}" gespeichert: ${sound.name} (Lautstärke: ${Math.round(button.volume * 100)}%)`);
};

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++;
  }
};

const previousPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--;
  }
};

// Reset der Swipe-Animation
const resetSwipeAnimation = () => {
  isSwiping.value = false;
  swipeOffset.value = 0;
};

// Swipe-Gesten Setup mit Animation
const setupSwipeGestures = () => {
  if (!contentRef.value) return;

  gesture = createGesture({
    el: contentRef.value.$el,
    threshold: 50,
    gestureName: 'swipe',
    onStart: () => {
      isSwiping.value = true;
    },
    onMove: (ev) => {
      const { deltaX } = ev;
      // Begrenze die Animation auf maximal 100px
      swipeOffset.value = Math.max(-100, Math.min(100, deltaX * 0.3));
    },
    onEnd: (ev) => {
      const { deltaX } = ev;
      
      // Swipe nach links (nächste Seite)
      if (deltaX < -50 && currentPage.value < totalPages.value) {
        swipeOffset.value = -100;
        setTimeout(() => {
          nextPage();
          resetSwipeAnimation();
        }, 300);
      }
      // Swipe nach rechts (vorherige Seite)
      else if (deltaX > 50 && currentPage.value > 1) {
        swipeOffset.value = 100;
        setTimeout(() => {
          previousPage();
          resetSwipeAnimation();
        }, 300);
      }
      else {
        // Zurück zur Ausgangsposition
        resetSwipeAnimation();
      }
    }
  });

  gesture.enable();
};

// Cleanup
const cleanupGestures = () => {
  if (gesture) {
    gesture.destroy();
    gesture = null;
  }
};

onMounted(() => {
  createAudioElements();
  setupSwipeGestures();
});

onUnmounted(() => {
  cleanupGestures();
  // Beim unmount alle Audio-Elemente stoppen
  audioElements.value.forEach(audio => {
    audio.pause();
    audio.currentTime = 0;
  });
});
</script>

<style scoped>
.button-container {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  justify-content: center;
}

/* Responsive Design */
@media (max-width: 480px) {
  .button-container {
    flex-direction: column;
    gap: 15px;
    padding: 15px;
  }
}

/* Landscape Mode - Querformat */
@media (max-width: 768px) and (orientation: landscape) {
  .button-container {
    flex-wrap: wrap;
    gap: 15px;
    padding: 15px;
  }
}
</style>
