<template>
  <div 
    class="sound-button"
    :class="{ 'pressed': isPressed }"
    @click="handleClick"
    @touchstart="handleTouchStart"
    @touchend="handleTouchEnd"
    @touchcancel="handleTouchCancel"
    @mousedown="handleMouseDown"
    @mouseup="handleMouseUp"
    @mouseleave="handleMouseLeave"
  >
    <div class="button-content">
      <ion-icon :icon="button.icon" class="button-icon"></ion-icon>
      <span class="button-text">{{ button.text }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import { ref } from 'vue';

interface Button {
  id: number;
  text: string;
  icon: any;
  isPressed: boolean;
  soundUrl?: string;
}

interface Props {
  button: Button;
}

interface Emits {
  (e: 'click', button: Button): void;
  (e: 'longPress', button: Button): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const isPressed = ref(false);
let longPressTimer: number | null = null;
let isLongPress = false;
let touchStartTime = 0;

const handleClick = () => {
  if (isLongPress) {
    isLongPress = false;
    return;
  }
  
  isPressed.value = true;
  emit('click', props.button);
  
  setTimeout(() => {
    isPressed.value = false;
  }, 200);
};

const handleTouchStart = () => {
  isPressed.value = true;
  isLongPress = false;
  touchStartTime = Date.now();
  
  longPressTimer = window.setTimeout(() => {
    isLongPress = true;
    emit('longPress', props.button);
  }, 500);
};

const handleTouchEnd = () => {
  const touchDuration = Date.now() - touchStartTime;
  
  if (longPressTimer) {
    clearTimeout(longPressTimer);
    longPressTimer = null;
  }
  
  // Wenn Touch zu kurz war, behandle als normalen Click
  if (touchDuration < 500 && !isLongPress) {
    handleClick();
  }
  
  setTimeout(() => {
    isPressed.value = false;
  }, 150);
};

const handleTouchCancel = () => {
  if (longPressTimer) {
    clearTimeout(longPressTimer);
    longPressTimer = null;
  }
  isPressed.value = false;
};

const handleMouseDown = () => {
  isLongPress = false;
  longPressTimer = window.setTimeout(() => {
    isLongPress = true;
    emit('longPress', props.button);
  }, 500);
};

const handleMouseUp = () => {
  if (longPressTimer) {
    clearTimeout(longPressTimer);
    longPressTimer = null;
  }
};

const handleMouseLeave = () => {
  if (longPressTimer) {
    clearTimeout(longPressTimer);
    longPressTimer = null;
  }
};
</script>

<style scoped>
.sound-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  padding: 30px 20px;
  text-align: center;
  color: white;
  font-weight: bold;
  font-size: 18px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  transition: all 0.2s ease;
  cursor: pointer;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  min-height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sound-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 35px rgba(0, 0, 0, 0.2);
}

.sound-button.pressed {
  transform: translateY(2px) scale(0.95);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  background: linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%);
}

.button-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.button-icon {
  font-size: 32px;
  color: white;
}

.button-text {
  font-size: 16px;
  font-weight: 600;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

/* Mobile Responsive */
@media (max-width: 480px) {
  .sound-button {
    min-height: 100px;
    padding: 25px 15px;
  }
  
  .button-icon {
    font-size: 28px;
  }
  
  .button-text {
    font-size: 14px;
  }
}
</style> 
