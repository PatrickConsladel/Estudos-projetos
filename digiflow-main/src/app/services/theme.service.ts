import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {

  private readonly STORAGE_KEY = 'digiflow-theme';
  private isDark = false;

  init(): void {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    this.isDark = saved ? saved === 'dark' : true; // escuro como padrão
    this.apply();
  }

  toggle(): void {
    this.isDark = !this.isDark;
    localStorage.setItem(this.STORAGE_KEY, this.isDark ? 'dark' : 'light');
    this.apply();
  }

  get dark(): boolean {
    return this.isDark;
  }

  private apply(): void {
    document.body.classList.toggle('dark-theme', this.isDark);
  }
}