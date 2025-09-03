import { Component } from '@angular/core';
import { AuthService } from "../../../core/services/AuthService";

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {
  activeMenu: string = 'dashboard';
  sidebarCollapsed: boolean = false;

  constructor(private auth: AuthService) {}

  /**
   * Set the active menu item
   */
  setActiveMenu(menu: string): void {
    this.activeMenu = menu;

    // Close sidebar on mobile after menu selection
    if (window.innerWidth <= 768) {
      this.sidebarCollapsed = true;
    }
  }

  /**
   * Get the page title based on active menu
   */
  getPageTitle(): string {
    const titles: { [key: string]: string } = {
      'dashboard': 'Tableau de bord',
      'users': 'Gestion des utilisateurs',
      'videos': 'Gestion des vidéos',
      'courses': 'Gestion des cours',
      'analytics': 'Analytiques',
      'settings': 'Paramètres'
    };

    return titles[this.activeMenu] || 'Tableau de bord';
  }

  /**
   * Toggle sidebar visibility (for mobile)
   */
  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;

    // Add/remove class to sidebar element
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) {
      if (this.sidebarCollapsed) {
        sidebar.classList.remove('open');
      } else {
        sidebar.classList.add('open');
      }
    }
  }

  /**
   * Logout user
   */
  logout(): void {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
      this.auth.logout();
    }
  }

  /**
   * Handle window resize to manage sidebar state
   */
  onWindowResize(): void {
    if (window.innerWidth > 768) {
      this.sidebarCollapsed = false;
      const sidebar = document.querySelector('.sidebar');
      if (sidebar) {
        sidebar.classList.remove('open');
      }
    }
  }

  ngOnInit(): void {
    // Add event listener for window resize
    window.addEventListener('resize', this.onWindowResize.bind(this));

    // Set initial sidebar state based on screen size
    if (window.innerWidth <= 768) {
      this.sidebarCollapsed = true;
    }
  }

  ngOnDestroy(): void {
    // Remove event listener to prevent memory leaks
    window.removeEventListener('resize', this.onWindowResize.bind(this));
  }

  /**
   * Handle clicks outside sidebar (for mobile)
   */
  onDocumentClick(event: Event): void {
    if (window.innerWidth <= 768 && !this.sidebarCollapsed) {
      const sidebar = document.querySelector('.sidebar');
      const target = event.target as HTMLElement;

      if (sidebar && !sidebar.contains(target) && !target.classList.contains('menu-toggle')) {
        this.sidebarCollapsed = true;
        sidebar.classList.remove('open');
      }
    }
  }

  /**
   * Get dashboard statistics (placeholder for real data)
   */
  getDashboardStats() {
    return {
      totalUsers: 1245,
      totalVideos: 856,
      activeCourses: 124,
      satisfactionRate: 89
    };
  }

  /**
   * Get recent activities (placeholder for real data)
   */
  getRecentActivities() {
    return [
      {
        type: 'user-registration',
        title: 'Nouveau utilisateur inscrit',
        timestamp: 'Il y a 5 minutes',
        icon: 'icon-user-plus'
      },
      {
        type: 'video-upload',
        title: 'Nouvelle vidéo uploadée',
        timestamp: 'Il y a 1 heure',
        icon: 'icon-video-upload'
      },
      {
        type: 'course-update',
        title: 'Cours mis à jour',
        timestamp: 'Il y a 3 heures',
        icon: 'icon-book-open'
      }
    ];
  }

  /**
   * Handle user management actions
   */
  onManageUsers(): void {
    this.setActiveMenu('users');
    // Add logic for user management
    console.log('Gestion des utilisateurs');
  }

  /**
   * Handle video management actions
   */
  onManageVideos(): void {
    this.setActiveMenu('videos');
    // Add logic for video management
    console.log('Gestion des vidéos');
  }

  /**
   * Handle adding new user
   */
  onAddUser(): void {
    // Implement user addition logic
    console.log('Ajouter un utilisateur');
  }

  /**
   * Handle adding new video
   */
  onAddVideo(): void {
    // Implement video addition logic
    console.log('Ajouter une vidéo');
  }

  /**
   * Navigate to specific section
   */
  navigateTo(section: string): void {
    this.setActiveMenu(section);
  }

  /**
   * Check if current menu is active
   */
  isMenuActive(menu: string): boolean {
    return this.activeMenu === menu;
  }
}
