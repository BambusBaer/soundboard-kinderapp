<template>
  <div class="pagination-container" v-if="totalPages > 1">
    <ion-button 
      fill="clear" 
      :disabled="currentPage === 1"
      @click="previousPage"
      class="pagination-button"
    >
      <ion-icon :icon="chevronBack" slot="start"></ion-icon>
      Zurück
    </ion-button>
    
    <div class="page-indicator">
      Seite {{ currentPage }} von {{ totalPages }}
    </div>
    
    <ion-button 
      fill="clear" 
      :disabled="currentPage === totalPages"
      @click="nextPage"
      class="pagination-button"
    >
      Weiter
      <ion-icon :icon="chevronForward" slot="end"></ion-icon>
    </ion-button>
  </div>
</template>

<script setup lang="ts">
import { IonButton, IonIcon } from '@ionic/vue';
import { chevronBack, chevronForward } from 'ionicons/icons';

interface Props {
  currentPage: number;
  totalPages: number;
}

interface Emits {
  (e: 'previous'): void;
  (e: 'next'): void;
}

defineProps<Props>();
const emit = defineEmits<Emits>();

const previousPage = () => {
  emit('previous');
};

const nextPage = () => {
  emit('next');
};
</script>

<style scoped>
.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  margin-top: 20px;
  margin-bottom: 20px;
}

.pagination-button {
  --color: #667eea;
  --color-hover: #5a6fd8;
  font-weight: 600;
  min-width: 100px;
}

.page-indicator {
  font-size: 16px;
  font-weight: 600;
  color: #667eea;
  background: white;
  padding: 8px 16px;
  border-radius: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* Responsive Design */
@media (max-width: 480px) {
  .pagination-container {
    flex-direction: row;
    gap: 10px;
    padding: 15px;
  }
  
  .pagination-button {
    min-width: 80px;
    font-size: 14px;
  }
  
  .page-indicator {
    font-size: 14px;
    padding: 6px 12px;
  }
}
</style> 
