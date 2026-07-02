/**
 * Shared Type Definitions for AI-Solutions Corporate SaaS Applet
 * Suitable for Enterprise Product Development Project
 */

export interface User {
  id: string;
  username: string;
  passwordHash?: string;
  role: 'admin' | 'user';
  profileImage?: string;
  companyName?: string;
  companyInfo?: string;
  email?: string;
}

export interface Blog {
  id: string;
  title: string;
  content: string;
  author: string;
  category: string;
  image: string;
  date: string;
  summary?: string;
  readTime?: string;
  status?: 'Draft' | 'Published' | 'Archived' | 'Unpublished';
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  location: string;
  image: string;
  date: string;
  overview?: string;
  highlights?: string[];
  gallery?: string[];
  status?: 'Draft' | 'Published' | 'Archived' | 'Cancelled';
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'AI Tech' | 'Modern Office' | 'Hardware Lab' | 'Enterprise Team';
  image: string;
  description: string;
  location: string;
  date: string;
}

export interface InquiryReply {
  id: string;
  adminUsername: string;
  message: string;
  createdAt: string;
  recipientEmail?: string;
  subject?: string;
  status?: string;
}

export interface Inquiry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  company: string;
  country: string;
  jobTitle: string;
  jobRequirement: string;
  createdAt: string;
  status: 'New' | 'In Progress' | 'Responded' | 'Closed' | 'Pending' | 'Completed';
  subject: string;
  replies?: InquiryReply[];

  // Custom Quotation and Budget Features
  inquiryId?: string;
  quotationRef?: string;
  selectedService?: string;
  estimatedBudget?: string;
  estimatedDeliveryTime?: string;
  projectRequirements?: string;
  companySize?: string;
  requiredFeatures?: string;
  hardwareRequirements?: {
    processor: string;
    ram: string;
    storage: string;
    os: string;
  };
  preferredCompletionDate?: string;
  additionalNotes?: string;
  followUpStatus?: string;
  followUpHistory?: Array<{
    id: string;
    date: string;
    note: string;
    adminName: string;
  }>;
  verificationCode?: string;
  approvalStatus?: 'Pending' | 'Approved' | 'Revoked' | 'Rejected';
}

export interface ChatMessage {
  id: string;
  sender: 'system' | 'customer' | 'ai' | 'operator';
  customerName: string;
  email?: string;
  message: string;
  createdAt: string;
}

export interface DashboardStats {
  totalBlogs: number;
  totalEvents: number;
  totalGallery: number;
  totalInquiries: number;
  totalMessages: number;
  totalChats: number;
  totalVisitors: number;
  totalFeedbacks?: number;
  totalAdmins?: number;
  inquiryStats: { category: string; count: number }[];
  monthlyTrends: { month: string; inquiries: number; chatMessages: number }[];
  recentActivity: { id: string; type: 'inquiry' | 'blog' | 'event' | 'message' | 'gallery' | 'feedback'; text: string; time: string }[];
}

export interface Service {
  id: string;
  title: string;
  desc: string;
  tech: string;
  iconName: string;
  budget?: string;
  deliveryTime?: string;
  features?: string[];
}

export interface ProjectFeedback {
  id: string;
  verificationCode: string;
  customerId: string;
  fullName: string;
  email: string;
  company: string;
  service: string;
  budget: string | number;
  rating: number;
  comment: string;
  createdAt: string;
  status: 'Approved' | 'Pending' | 'Rejected' | 'New' | 'Reviewed';
  lastUpdated: string;

  // Backwards compatibility with existing logs & virtual chatbot context:
  personName?: string;
  personRole?: string;
  userName?: string;
  userEmail?: string;
  feedbackText?: string;
  projectScope?: string;
  userId?: string;
}

export interface RecentLoginLog {
  id: string;
  time: string;
  ip: string;
  device: string;
  status: 'Success' | 'Failed';
}

export interface SystemSettings {
  theme: 'dark' | 'light' | 'system';
  accentColor: 'blue' | 'purple' | 'green' | 'orange' | 'red' | 'teal';
  layout: 'default' | 'compact' | 'wide';
  sidebar: 'expanded' | 'collapsed' | 'auto';
  fontSize: 'small' | 'medium' | 'large';
  borderRadius: 'standard' | 'rounded' | 'modern';
  animationsEnabled: boolean;
  
  // Notification Settings
  notifyEnquiries: boolean;
  notifyFeedback: boolean;
  notifyBlogs: boolean;
  notifyEvents: boolean;
  notifyChatbot: boolean;
  notifySystemAlerts: boolean;
  notifyEmail: boolean;
  
  // Security Settings
  twoFactorEnabled: boolean;
  loginAttemptProtection: boolean;
  sessionTimeout: number; // in minutes
  accountLockLimit: number; // failed attempts limit
  recentLogins: RecentLoginLog[];
  
  // Company Information
  companyLogo?: string;
  supportEmail?: string;
  telephone?: string;
  address?: string;
  businessHours?: string;
  websiteUrl?: string;
}

export interface AuditLogItem {
  id: string;
  time: string;
  action: string;
  username: string;
  ip: string;
  details: string;
}

export interface CommunicationLog {
  id: string;
  adminName: string;
  sentAt: string;
  subject: string;
  body: string;
  status: 'Sent' | 'Failed';
}

export interface EventRegistration {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  jobTitle: string;
  participants: number;
  eventName: string;
  eventDate: string;
  registrationDate: string;
  status: 'Registered' | 'Confirmed' | 'Attended' | 'Cancelled';
  referenceNumber: string;
  communicationHistory: CommunicationLog[];
}

export interface ServiceRegistration {
  id: string;
  inquiryId: string;
  customerId?: string;
  customerName: string;
  email: string;
  company: string;
  selectedService: string;
  selectedBudget: string;
  registrationDate: string;
  verificationCode: string;
  approvalStatus?: 'Pending' | 'Approved' | 'Revoked' | 'Rejected';
}




