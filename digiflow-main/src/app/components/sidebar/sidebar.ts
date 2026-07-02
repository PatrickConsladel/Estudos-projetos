import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';


@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {

  sidebarCollapsed = false;

  activeMenu: number | null = null;
  
  activeItem = '';

  toggleSidebar() {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

setActive(item: string) {
  this.activeItem = item;
}

  toggleMenu(index: number) {
    this.activeMenu = this.activeMenu === index ? null : index;
  }
}


