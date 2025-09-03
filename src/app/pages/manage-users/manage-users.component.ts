import { Component, OnInit } from '@angular/core';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'student';
  status: 'active' | 'inactive' | 'blocked';
  avatar?: string;
  createdAt: Date;
  lastLogin: Date;
}

export interface UserForm {
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'student' | '';
  status: 'active' | 'inactive' | 'blocked';
  password?: string;
}

@Component({
  selector: 'app-manage-users',
  templateUrl: './manage-users.component.html',
  styleUrls: ['./manage-users.component.css']
})
export class ManageUsersComponent implements OnInit {
  // Data properties
  users: User[] = [];
  filteredUsers: User[] = [];
  paginatedUsers: User[] = [];
  selectedUsers: number[] = [];

  // Stats
  totalUsers: number = 0;
  activeUsers: number = 0;
  newUsersToday: number = 0;
  blockedUsers: number = 0;

  // Filters
  searchTerm: string = '';
  statusFilter: string = '';
  roleFilter: string = '';

  // Sorting
  sortField: string = 'createdAt';
  sortDirection: 'asc' | 'desc' = 'desc';

  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 25;
  totalPages: number = 1;

  // Modal
  showUserModal: boolean = false;
  editingUser: User | null = null;
  userForm: UserForm = this.getEmptyUserForm();

  // Selection
  allSelected: boolean = false;

  // Expose Math to template
  Math = Math;

  constructor() {}

  ngOnInit(): void {
    this.loadUsers();
    this.calculateStats();
    this.filterUsers();
  }

  // Data Loading
  loadUsers(): void {
    // Simulate API call - replace with actual service call
    this.users = this.generateMockUsers();
    this.filteredUsers = [...this.users];
    this.updatePagination();
  }

  generateMockUsers(): User[] {
    const mockUsers: User[] = [];
    const names = [
      'Ahmed Ben Ali', 'Fatma Trabelsi', 'Mohamed Sassi', 'Leila Khemir',
      'Karim Bouaziz', 'Salma Mejri', 'Youssef Gharbi', 'Amina Jendoubi',
      'Mehdi Chebbi', 'Rim Mahfoudh', 'Sami Belhadj', 'Nour Hammami'
    ];
    const domains = ['gmail.com', 'yahoo.fr', 'outlook.com', 'email.tn'];
    const roles: ('admin' | 'teacher' | 'student')[] = ['admin', 'teacher', 'student'];
    const statuses: ('active' | 'inactive' | 'blocked')[] = ['active', 'inactive', 'blocked'];

    for (let i = 1; i <= 50; i++) {
      const name = names[Math.floor(Math.random() * names.length)];
      const email = `${name.toLowerCase().replace(' ', '.')}${i}@${domains[Math.floor(Math.random() * domains.length)]}`;
      const role = roles[Math.floor(Math.random() * roles.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];

      mockUsers.push({
        id: i,
        name: `${name} ${i}`,
        email: email,
        role: role,
        status: status,
        avatar: `https://i.pravatar.cc/150?img=${i}`,
        createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000),
        lastLogin: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
      });
    }

    return mockUsers;
  }

  calculateStats(): void {
    this.totalUsers = this.users.length;
    this.activeUsers = this.users.filter(u => u.status === 'active').length;
    this.blockedUsers = this.users.filter(u => u.status === 'blocked').length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    this.newUsersToday = this.users.filter(u => u.createdAt >= today).length;
  }

  // Filtering and Searching
  filterUsers(): void {
    let filtered = [...this.users];

    // Search filter
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term) ||
        user.id.toString().includes(term)
      );
    }

    // Status filter
    if (this.statusFilter) {
      filtered = filtered.filter(user => user.status === this.statusFilter);
    }

    // Role filter
    if (this.roleFilter) {
      filtered = filtered.filter(user => user.role === this.roleFilter);
    }

    // Apply sorting
    filtered = this.sortUsers(filtered);

    this.filteredUsers = filtered;
    this.currentPage = 1;
    this.updatePagination();
    this.updateSelection();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.statusFilter = '';
    this.roleFilter = '';
    this.filterUsers();
  }

  // Sorting
  sortBy(field: string): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.filterUsers();
  }

  sortUsers(users: User[]): User[] {
    return users.sort((a, b) => {
      let valueA: any, valueB: any;

      switch (this.sortField) {
        case 'name':
          valueA = a.name.toLowerCase();
          valueB = b.name.toLowerCase();
          break;
        case 'email':
          valueA = a.email.toLowerCase();
          valueB = b.email.toLowerCase();
          break;
        case 'createdAt':
          valueA = a.createdAt.getTime();
          valueB = b.createdAt.getTime();
          break;
        case 'lastLogin':
          valueA = a.lastLogin.getTime();
          valueB = b.lastLogin.getTime();
          break;
        default:
          valueA = a[this.sortField as keyof User];
          valueB = b[this.sortField as keyof User];
      }

      if (valueA < valueB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valueA > valueB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  // Pagination
  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredUsers.length / this.itemsPerPage);
    this.currentPage = Math.min(this.currentPage, this.totalPages || 1);

    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedUsers = this.filteredUsers.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  onItemsPerPageChange(): void {
    this.currentPage = 1;
    this.updatePagination();
  }

  // Selection
  toggleUserSelection(userId: number): void {
    const index = this.selectedUsers.indexOf(userId);
    if (index === -1) {
      this.selectedUsers.push(userId);
    } else {
      this.selectedUsers.splice(index, 1);
    }
    this.updateSelection();
  }

  toggleSelectAll(): void {
    if (this.allSelected) {
      this.selectedUsers = [];
    } else {
      this.selectedUsers = this.paginatedUsers.map(user => user.id);
    }
    this.updateSelection();
  }

  selectAll(): void {
    this.selectedUsers = this.filteredUsers.map(user => user.id);
    this.updateSelection();
  }

  updateSelection(): void {
    const currentPageIds = this.paginatedUsers.map(user => user.id);
    this.allSelected = currentPageIds.length > 0 &&
      currentPageIds.every(id => this.selectedUsers.includes(id));
  }

  isSelected(userId: number): boolean {
    return this.selectedUsers.includes(userId);
  }

  // User Actions
  viewUser(user: User): void {
    console.log('Voir utilisateur:', user);
    // Implement view user logic
  }

  editUser(user: User): void {
    this.editingUser = user;
    this.userForm = {
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status
    };
    this.showUserModal = true;
  }

  deleteUser(user: User): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur "${user.name}" ?`)) {
      this.users = this.users.filter(u => u.id !== user.id);
      this.calculateStats();
      this.filterUsers();
      console.log('Utilisateur supprimé:', user);
    }
  }

  deleteSelected(): void {
    if (this.selectedUsers.length === 0) return;

    if (confirm(`Êtes-vous sûr de vouloir supprimer ${this.selectedUsers.length} utilisateur(s) ?`)) {
      this.users = this.users.filter(u => !this.selectedUsers.includes(u.id));
      this.selectedUsers = [];
      this.calculateStats();
      this.filterUsers();
      console.log('Utilisateurs supprimés');
    }
  }

  toggleUserStatus(user: User): void {
    const newStatus = user.status === 'active' ? 'blocked' : 'active';
    const action = newStatus === 'active' ? 'débloquer' : 'bloquer';

    if (confirm(`Êtes-vous sûr de vouloir ${action} l'utilisateur "${user.name}" ?`)) {
      user.status = newStatus;
      this.calculateStats();
      console.log(`Utilisateur ${action}é:`, user);
    }
  }

  exportUsers(): void {
    console.log('Export des utilisateurs');
    // Implement export logic
  }

  // Modal Actions
  openAddUserModal(): void {
    this.editingUser = null;
    this.userForm = this.getEmptyUserForm();
    this.showUserModal = true;
  }

  closeUserModal(): void {
    this.showUserModal = false;
    this.editingUser = null;
    this.userForm = this.getEmptyUserForm();
  }

  saveUser(): void {
    if (!this.userForm.name || !this.userForm.email || !this.userForm.role) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (this.editingUser) {
      // Update existing user
      const index = this.users.findIndex(u => u.id === this.editingUser!.id);
      if (index !== -1) {
        this.users[index] = {
          ...this.users[index],
          name: this.userForm.name,
          email: this.userForm.email,
          role: this.userForm.role as 'admin' | 'teacher' | 'student',
          status: this.userForm.status
        };
      }
    } else {
      // Create new user
      const newUser: User = {
        id: Math.max(...this.users.map(u => u.id)) + 1,
        name: this.userForm.name,
        email: this.userForm.email,
        role: this.userForm.role as 'admin' | 'teacher' | 'student',
        status: this.userForm.status,
        createdAt: new Date(),
        lastLogin: new Date()
      };
      this.users.push(newUser);
    }

    this.calculateStats();
    this.filterUsers();
    this.closeUserModal();
  }

  private getEmptyUserForm(): UserForm {
    return {
      name: '',
      email: '',
      role: '',
      status: 'active'
    };
  }

  // Utility Methods
  getRoleLabel(role: string): string {
    const labels: { [key: string]: string } = {
      'admin': 'Administrateur',
      'teacher': 'Enseignant',
      'student': 'Étudiant'
    };
    return labels[role] || role;
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'active': 'Actif',
      'inactive': 'Inactif',
      'blocked': 'Bloqué'
    };
    return labels[status] || status;
  }

  formatDate(date: Date): string {
    if (!date) return 'Jamais';

    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return 'Aujourd\'hui';
    if (days === 1) return 'Hier';
    if (days < 7) return `Il y a ${days} jours`;
    if (days < 30) return `Il y a ${Math.floor(days / 7)} semaines`;
    if (days < 365) return `Il y a ${Math.floor(days / 30)} mois`;

    return date.toLocaleDateString('fr-FR');
  }

  isRecentLogin(date: Date): boolean {
    if (!date) return false;
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = diff / (1000 * 60 * 60);
    return hours < 24; // Less than 24 hours ago
  }

  trackByUserId(index: number, user: User): number {
    return user.id;
  }
}
