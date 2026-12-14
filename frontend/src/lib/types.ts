export type ProjectStatus = 'Live' | 'Completed' | 'In Progress' | 'Prototype' | 'Concept';
export type EnquiryType = 'Clients' | 'Schools' | 'Partners' | 'Events' | 'General';

export interface Impact {
  schools: number;
  universities: number;
  pupils: number;
  students: number;
  last_updated: string;
  methodology: string;
}
export interface Partner {
  id: number; name: string; category: string; description: string;
  website_url: string; logo_url: string; display_order: number; is_active: boolean;
}
export interface Project {
  id: number; title: string; slug: string; category: string; challenge: string; role: string;
  solution: string; technologies: string; outcome: string; status: ProjectStatus; image_url: string;
  featured: boolean; is_published: boolean; display_order: number;
}
export interface EventItem {
  id: number; title: string; subtitle: string; category: string; date_str: string; location: string;
  description: string; status: 'Upcoming' | 'Past'; image_url: string; registration_url: string;
  is_published: boolean; display_order: number;
}
export type ReviewStatus = 'Pending' | 'Approved' | 'Flagged';

export interface Article {
  id: number; title: string; slug: string; section: 'Insights' | 'Newsroom'; summary: string;
  content_md: string; image_url: string; published_at: string | null; is_published: boolean;
  author_name?: string; author_email?: string; review_status?: ReviewStatus; flag_reason?: string;
}
export interface TeamMember {
  id: number; name: string; role: string; arm: string; bio: string; image_url: string;
  is_founder: boolean; display_order: number; is_active: boolean;
}
export interface GalleryPhoto {
  id: number; album: string; title: string; caption: string; image_url: string; display_order: number; is_active: boolean;
}
export interface DocumentItem {
  id: number; title: string; description: string; file_url: string; display_order: number; is_active: boolean;
}
export type SiteSettings = Record<string, string>;

export interface SiteData {
  settings: SiteSettings;
  impact: Impact;
  partners: { items: Partner[]; total: number };
  projects: Project[];
  events: EventItem[];
  articles: Article[];
  team: TeamMember[];
  gallery: GalleryPhoto[];
  documents: DocumentItem[];
  generated_at?: string;
}

export interface SearchItem {
  title: string; description?: string; category: string; url?: string; icon?: string; external?: boolean; action?: string;
}
