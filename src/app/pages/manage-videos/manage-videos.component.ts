import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';

export interface Video {
  id: number;
  title: string;
  description: string;
  thumbnail: string;
  duration: number; // in minutes
  views: number;
  category: 'programming' | 'design' | 'marketing' | 'business' | 'language';
  status: 'published' | 'draft' | 'pending' | 'private';
  author: string;
  createdAt: Date;
  tags: string[];
  allowComments: boolean;
  allowDownload: boolean;
  videoUrl?: string;
}

export interface VideoForm {
  title: string;
  description: string;
  category: 'programming' | 'design' | 'marketing' | 'business' | 'language' | '';
  status: 'published' | 'draft' | 'pending' | 'private';
  duration: number;
  tags: string;
  allowComments: boolean;
  allowDownload: boolean;
  videoFile?: File;
  thumbnailFile?: File;
}

@Component({
  selector: 'app-manage-videos',
  templateUrl: './manage-videos.component.html',
  styleUrls: ['./manage-videos.component.css']
})
export class ManageVideosComponent implements OnInit {
  @ViewChild('videoFileInput') videoFileInput!: ElementRef;
  @ViewChild('thumbnailFileInput') thumbnailFileInput!: ElementRef;

  // Data properties
  videos: Video[] = [];
  filteredVideos: Video[] = [];
  paginatedVideos: Video[] = [];
  selectedVideos: number[] = [];

  // Stats
  totalVideos: number = 0;
  publishedVideos: number = 0;
  pendingVideos: number = 0;
  totalViews: number = 0;

  // View mode
  viewMode: 'grid' | 'list' = 'grid';

  // Filters
  searchTerm: string = '';
  statusFilter: string = '';
  categoryFilter: string = '';
  durationFilter: string = '';

  // Sorting
  sortField: string = 'createdAt';
  sortDirection: 'asc' | 'desc' = 'desc';

  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 12;
  totalPages: number = 1;

  // Modal
  showVideoModal: boolean = false;
  editingVideo: Video | null = null;
  videoForm: VideoForm = this.getEmptyVideoForm();

  // Selection
  allSelected: boolean = false;

  // Expose Math to template
  Math = Math;

  constructor() {}

  ngOnInit(): void {
    this.loadVideos();
    this.calculateStats();
    this.filterVideos();
  }

  // Data Loading
  loadVideos(): void {
    // Simulate API call - replace with actual service call
    this.videos = this.generateMockVideos();
    this.filteredVideos = [...this.videos];
    this.updatePagination();
  }

  generateMockVideos(): Video[] {
    const mockVideos: Video[] = [];
    const titles = [
      'Introduction à Angular', 'Design System avec Figma', 'Marketing Digital 2024',
      'Gestion d\'équipe agile', 'Apprendre le français', 'React vs Angular',
      'UI/UX Best Practices', 'Social Media Marketing', 'Leadership Management',
      'English for Business', 'Vue.js Fundamentals', 'Adobe Photoshop Pro',
      'Content Marketing Strategy', 'Project Management', 'Spanish Basics',
      'Node.js Backend', 'Brand Identity Design', 'Email Marketing',
      'Team Building', 'German Language Course'
    ];

    const categories: ('programming' | 'design' | 'marketing' | 'business' | 'language')[] =
      ['programming', 'design', 'marketing', 'business', 'language'];

    const statuses: ('published' | 'draft' | 'pending' | 'private')[] =
      ['published', 'draft', 'pending', 'private'];

    const authors = [
      'Prof. Ahmed Kallel', 'Dr. Fatma Ben Ali', 'Ing. Karim Trabelsi',
      'Mme. Leila Sassi', 'M. Youssef Mejri', 'Dr. Amina Gharbi'
    ];

    for (let i = 1; i <= 50; i++) {
      const title = `${titles[Math.floor(Math.random() * titles.length)]} - Partie ${i}`;
      const category = categories[Math.floor(Math.random() * categories.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const author = authors[Math.floor(Math.random() * authors.length)];
      const duration = Math.floor(Math.random() * 60) + 5; // 5 to 65 minutes
      const views = Math.floor(Math.random() * 10000);

      mockVideos.push({
        id: i,
        title: title,
        description: `Description détaillée de la vidéo "${title}". Cette vidéo couvre les aspects essentiels du sujet avec des exemples pratiques et des exercices.`,
        thumbnail: `https://picsum.photos/320/180?random=${i}`,
        duration: duration,
        views: views,
        category: category,
        status: status,
        author: author,
        createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000),
        tags: this.generateTags(category),
        allowComments: Math.random() > 0.3,
        allowDownload: Math.random() > 0.5,
        videoUrl: `https://example.com/videos/${i}.mp4`
      });
    }

    return mockVideos.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  generateTags(category: string): string[] {
    const tagsByCategory: { [key: string]: string[] } = {
      programming: ['JavaScript', 'TypeScript', 'Angular', 'React', 'Node.js', 'API'],
      design: ['UI/UX', 'Figma', 'Photoshop', 'Illustrator', 'Design System'],
      marketing: ['Digital Marketing', 'SEO', 'Social Media', 'Content', 'Analytics'],
      business: ['Management', 'Leadership', 'Strategy', 'Planning', 'Team'],
      language: ['Grammar', 'Vocabulary', 'Conversation', 'Pronunciation', 'Writing']
    };

    const availableTags = tagsByCategory[category] || [];
    const numTags = Math.floor(Math.random() * 3) + 2; // 2-4 tags
    return availableTags.slice(0, numTags);
  }

  calculateStats(): void {
    this.totalVideos = this.videos.length;
    this.publishedVideos = this.videos.filter(v => v.status === 'published').length;
    this.pendingVideos = this.videos.filter(v => v.status === 'pending').length;
    this.totalViews = this.videos.reduce((sum, video) => sum + video.views, 0);
  }

  // View Mode
  setViewMode(mode: 'grid' | 'list'): void {
    this.viewMode = mode;
    // Adjust items per page based on view mode
    this.itemsPerPage = mode === 'grid' ? 12 : 25;
    this.updatePagination();
  }

  // Filtering and Searching
  filterVideos(): void {
    let filtered = [...this.videos];

    // Search filter
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(video =>
        video.title.toLowerCase().includes(term) ||
        video.description.toLowerCase().includes(term) ||
        video.author.toLowerCase().includes(term) ||
        video.tags.some(tag => tag.toLowerCase().includes(term))
      );
    }

    // Status filter
    if (this.statusFilter) {
      filtered = filtered.filter(video => video.status === this.statusFilter);
    }

    // Category filter
    if (this.categoryFilter) {
      filtered = filtered.filter(video => video.category === this.categoryFilter);
    }

    // Duration filter
    if (this.durationFilter) {
      switch (this.durationFilter) {
        case 'short':
          filtered = filtered.filter(video => video.duration < 10);
          break;
        case 'medium':
          filtered = filtered.filter(video => video.duration >= 10 && video.duration <= 30);
          break;
        case 'long':
          filtered = filtered.filter(video => video.duration > 30);
          break;
      }
    }

    // Apply sorting
    filtered = this.sortVideos(filtered);

    this.filteredVideos = filtered;
    this.currentPage = 1;
    this.updatePagination();
    this.updateSelection();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.statusFilter = '';
    this.categoryFilter = '';
    this.durationFilter = '';
    this.filterVideos();
  }

  // Sorting
  sortBy(field: string): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.filterVideos();
  }

  sortVideos(videos: Video[]): Video[] {
    return videos.sort((a, b) => {
      let valueA: any, valueB: any;

      switch (this.sortField) {
        case 'title':
          valueA = a.title.toLowerCase();
          valueB = b.title.toLowerCase();
          break;
        case 'views':
          valueA = a.views;
          valueB = b.views;
          break;
        case 'duration':
          valueA = a.duration;
          valueB = b.duration;
          break;
        case 'createdAt':
          valueA = a.createdAt.getTime();
          valueB = b.createdAt.getTime();
          break;
        default:
          valueA = a[this.sortField as keyof Video];
          valueB = b[this.sortField as keyof Video];
      }

      if (valueA < valueB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valueA > valueB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  // Pagination
  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredVideos.length / this.itemsPerPage);
    this.currentPage = Math.min(this.currentPage, this.totalPages || 1);

    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedVideos = this.filteredVideos.slice(startIndex, endIndex);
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
  toggleVideoSelection(videoId: number): void {
    const index = this.selectedVideos.indexOf(videoId);
    if (index === -1) {
      this.selectedVideos.push(videoId);
    } else {
      this.selectedVideos.splice(index, 1);
    }
    this.updateSelection();
  }

  toggleSelectAll(): void {
    if (this.allSelected) {
      this.selectedVideos = [];
    } else {
      this.selectedVideos = this.paginatedVideos.map(video => video.id);
    }
    this.updateSelection();
  }

  selectAll(): void {
    this.selectedVideos = this.filteredVideos.map(video => video.id);
    this.updateSelection();
  }

  updateSelection(): void {
    const currentPageIds = this.paginatedVideos.map(video => video.id);
    this.allSelected = currentPageIds.length > 0 &&
      currentPageIds.every(id => this.selectedVideos.includes(id));
  }

  isSelected(videoId: number): boolean {
    return this.selectedVideos.includes(videoId);
  }

  // Video Actions
  playVideo(video: Video): void {
    console.log('Lecture vidéo:', video);
    // Implement video player logic
  }

  viewVideo(video: Video): void {
    console.log('Voir vidéo:', video);
    // Implement view video logic
  }

  editVideo(video: Video): void {
    this.editingVideo = video;
    this.videoForm = {
      title: video.title,
      description: video.description,
      category: video.category,
      status: video.status,
      duration: video.duration,
      tags: video.tags.join(', '),
      allowComments: video.allowComments,
      allowDownload: video.allowDownload
    };
    this.showVideoModal = true;
  }

  shareVideo(video: Video): void {
    console.log('Partager vidéo:', video);
    // Implement share video logic
  }

  deleteVideo(video: Video): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer la vidéo "${video.title}" ?`)) {
      this.videos = this.videos.filter(v => v.id !== video.id);
      this.calculateStats();
      this.filterVideos();
      console.log('Vidéo supprimée:', video);
    }
  }

  deleteSelected(): void {
    if (this.selectedVideos.length === 0) return;

    if (confirm(`Êtes-vous sûr de vouloir supprimer ${this.selectedVideos.length} vidéo(s) ?`)) {
      this.videos = this.videos.filter(v => !this.selectedVideos.includes(v.id));
      this.selectedVideos = [];
      this.calculateStats();
      this.filterVideos();
      console.log('Vidéos supprimées');
    }
  }

  exportVideos(): void {
    console.log('Export des vidéos');
    // Implement export logic
    const csvData = this.generateCSVData();
    this.downloadCSV(csvData, 'videos_export.csv');
  }

  generateCSVData(): string {
    const headers = ['ID', 'Titre', 'Auteur', 'Catégorie', 'Statut', 'Durée (min)', 'Vues', 'Date de création'];
    const rows = this.filteredVideos.map(video => [
      video.id,
      `"${video.title}"`,
      video.author,
      this.getCategoryLabel(video.category),
      this.getStatusLabel(video.status),
      video.duration,
      video.views,
      this.formatDate(video.createdAt)
    ]);

    return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  }

  downloadCSV(csvData: string, filename: string): void {
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  // Modal Actions
  openAddVideoModal(): void {
    this.editingVideo = null;
    this.videoForm = this.getEmptyVideoForm();
    this.showVideoModal = true;
  }

  closeVideoModal(): void {
    this.showVideoModal = false;
    this.editingVideo = null;
    this.videoForm = this.getEmptyVideoForm();
  }

  saveVideo(): void {
    if (!this.videoForm.title || !this.videoForm.category) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (this.editingVideo) {
      // Update existing video
      const index = this.videos.findIndex(v => v.id === this.editingVideo!.id);
      if (index !== -1) {
        this.videos[index] = {
          ...this.videos[index],
          title: this.videoForm.title,
          description: this.videoForm.description,
          category: this.videoForm.category as Video['category'],
          status: this.videoForm.status,
          duration: this.videoForm.duration,
          tags: this.videoForm.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
          allowComments: this.videoForm.allowComments,
          allowDownload: this.videoForm.allowDownload
        };
      }
    } else {
      // Create new video
      const newVideo: Video = {
        id: Math.max(...this.videos.map(v => v.id)) + 1,
        title: this.videoForm.title,
        description: this.videoForm.description,
        thumbnail: 'https://picsum.photos/320/180?random=' + Date.now(),
        duration: this.videoForm.duration,
        views: 0,
        category: this.videoForm.category as Video['category'],
        status: this.videoForm.status,
        author: 'Utilisateur actuel', // Replace with actual user
        createdAt: new Date(),
        tags: this.videoForm.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        allowComments: this.videoForm.allowComments,
        allowDownload: this.videoForm.allowDownload
      };
      this.videos.unshift(newVideo);
    }

    this.calculateStats();
    this.filterVideos();
    this.closeVideoModal();
  }

  private getEmptyVideoForm(): VideoForm {
    return {
      title: '',
      description: '',
      category: '',
      status: 'draft',
      duration: 0,
      tags: '',
      allowComments: true,
      allowDownload: false
    };
  }

  // File Upload Methods
  triggerVideoUpload(): void {
    this.videoFileInput.nativeElement.click();
  }

  triggerThumbnailUpload(): void {
    this.thumbnailFileInput.nativeElement.click();
  }

  onVideoFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('video/')) {
        alert('Veuillez sélectionner un fichier vidéo valide');
        return;
      }

      // Validate file size (500MB max)
      if (file.size > 500 * 1024 * 1024) {
        alert('Le fichier est trop volumineux (max 500MB)');
        return;
      }

      this.videoForm.videoFile = file;

      // Auto-extract duration if possible (simplified simulation)
      if (file.size > 0) {
        this.videoForm.duration = Math.round((file.size / (1024 * 1024)) * 0.5); // Rough estimation
      }
    }
  }

  onThumbnailFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Veuillez sélectionner un fichier image valide');
        return;
      }

      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        alert('Le fichier est trop volumineux (max 10MB)');
        return;
      }

      this.videoForm.thumbnailFile = file;
    }
  }

  removeVideoFile(): void {
    this.videoForm.videoFile = undefined;
    this.videoFileInput.nativeElement.value = '';
  }

  removeThumbnailFile(): void {
    this.videoForm.thumbnailFile = undefined;
    this.thumbnailFileInput.nativeElement.value = '';
  }

  // Utility Methods
  getCategoryLabel(category: string): string {
    const labels: { [key: string]: string } = {
      'programming': 'Programmation',
      'design': 'Design',
      'marketing': 'Marketing',
      'business': 'Business',
      'language': 'Langues'
    };
    return labels[category] || category;
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'published': 'Publié',
      'draft': 'Brouillon',
      'pending': 'En attente',
      'private': 'Privé'
    };
    return labels[status] || status;
  }

  formatDate(date: Date): string {
    if (!date) return 'N/A';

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

  formatDuration(minutes: number): string {
    if (minutes < 60) {
      return `${Math.floor(minutes)}min`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.floor(minutes % 60);
    return `${hours}h ${remainingMinutes}min`;
  }

  formatViews(views: number): string {
    if (views < 1000) return views.toString();
    if (views < 1000000) return `${(views / 1000).toFixed(1)}K`;
    return `${(views / 1000000).toFixed(1)}M`;
  }

  truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  trackByVideoId(index: number, video: Video): number {
    return video.id;
  }
}
