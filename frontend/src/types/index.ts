export interface User {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'student' | 'instructor' | 'admin';
  bio: string;
  phone: string;
  isActive?: boolean;
  isVerified?: boolean;
  expertise?: string[];
  socialLinks?: {
    website?: string;
    linkedin?: string;
    twitter?: string;
    youtube?: string;
  };
  totalStudents?: number;
  totalRevenue?: number;
  createdAt: string;
}

export interface Course {
  _id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription: string;
  thumbnail: string;
  previewVideo?: string;
  promoVideoUrl?: string;
  promoVideoPublicId?: string;
  promoVideoStatus?: 'none' | 'uploading' | 'processing' | 'ready';
  instructor: User | string;
  category: Category | string;
  price: number;
  discountPrice?: number;
  isFree: boolean;
  level: 'beginner' | 'intermediate' | 'advanced' | 'all';
  language: string;
  tags: string[];
  requirements: string[];
  whatYouWillLearn: string[];
  targetAudience: string[];
  totalLessons: number;
  totalDuration: number;
  totalStudents: number;
  averageRating: number;
  totalReviews: number;
  totalRevenue: number;
  isPublished: boolean;
  hasCertificate: boolean;
  hasQuiz: boolean;
  lessons?: Lesson[];
  createdAt: string;
  updatedAt: string;
}

export interface Lesson {
  _id: string;
  title: string;
  course: string;
  section: string;
  order: number;
  type: 'video' | 'article' | 'quiz' | 'text';
  videoUrl?: string;
  videoPublicId?: string;
  videoStatus?: 'empty' | 'uploading' | 'processing' | 'ready';
  videoDuration: number;
  videoProvider?: string;
  content?: string;
  isFreePreview: boolean;
  isPublished: boolean;
  resources?: { title: string; fileUrl: string; fileType: string }[];
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  image?: string;
  courseCount: number;
}

export interface Enrollment {
  _id: string;
  student: User | string;
  course: Course;
  enrolledAt: string;
  enrollmentType: 'free' | 'purchased' | 'subscription';
  progress: {
    completedLessons: string[];
    lastLesson?: string;
    percentage: number;
    lastAccessedAt?: string;
  };
  isCompleted: boolean;
  completedAt?: string;
  certificateIssued: boolean;
  certificate?: Certificate;
}

export interface Certificate {
  _id: string;
  certificateId: string;
  studentName: string;
  courseTitle: string;
  instructorName: string;
  issuedAt: string;
  pdfUrl?: string;
  verificationUrl?: string;
  course?: Course;
}

export interface Review {
  _id: string;
  student: User;
  course: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface Payment {
  _id: string;
  user: string;
  course?: Course;
  amount: number;
  currency: string;
  paymentMethod: 'paypal';
  paymentType: 'one_time';
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  createdAt: string;
}

export interface WishlistItem {
  _id: string;
  user: string;
  course: Course;
  createdAt: string;
}

// ── Booking System ──────────────────────────────────────────────

export interface SessionType {
  _id: string;
  instructor: string | User;
  title: string;
  description?: string;
  mode: 'one_on_one' | 'group';
  durationMinutes: number;
  price: number;
  currency: string;
  maxParticipants: number;
  isActive: boolean;
  createdAt: string;
}

export interface SessionBooking {
  _id: string;
  bookingType: 'one_on_one' | 'group';
  groupSessionId?: string;
  student: string | User;
  instructor: string | User;
  sessionType: SessionType | string;
  scheduledAt: string;
  durationMinutes: number;
  status: 'pending_payment' | 'confirmed' | 'completed' | 'cancelled' | 'refunded';
  amount: number;
  currency: string;
  meetLink?: string;
  studentNotes?: string;
  instructorNotes?: string;
  cancelledAt?: string;
  refundAmount?: number;
  createdAt: string;
}

export interface GroupSession {
  _id: string;
  instructor: string | User;
  sessionType: SessionType | string;
  scheduledAt: string;
  durationMinutes: number;
  maxParticipants: number;
  currentParticipants: number;
  status: 'scheduled' | 'completed' | 'cancelled';
  meetLink?: string;
}

export interface AvailabilitySlot {
  start: string;
  end: string;
}

export interface AvailabilityWindow {
  _id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  timezone: string;
}

export interface AvailabilityExceptionData {
  _id: string;
  date: string;
  isAvailable: boolean;
  startTime?: string;
  endTime?: string;
  reason?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: {
    total: number;
    page: number;
    pages: number;
    limit: number;
  };
}
