export interface Button {
  id: number;
  text: string;
  icon: any;
  isPressed: boolean;
  soundUrl?: string;
  volume?: number; // Lautstärke zwischen 0 und 1
}

export interface Sound {
  id: number;
  name: string;
  url: string;
  duration: string;
  icon: any;
  volume?: number; // Lautstärke zwischen 0 und 1
} 
