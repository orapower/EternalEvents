export type UserRole = 'editor' | 'admin';
export type InvitedBy = 'bride' | 'groom';
export type InvitationStatus = 'newly_added' | 'invited' | 'accepted' | 'declined';
export type NotableType = 'wedding' | 'event' | 'guest';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface Wedding {
  id: string;
  name: string;
  weddingDate: string;
  description: string | null;
  isOwner: boolean;
  guestCount: number;
  eventCount: number;
  editors?: WeddingEditor[];
  createdAt: string;
  updatedAt: string;
}

export interface WeddingEditor {
  id: string;
  name: string;
  email: string;
  isOwner: boolean;
}

export interface Event {
  id: string;
  weddingId: string;
  name: string;
  eventDatetime: string;
  location: string;
  invitations?: InvitationWithGuest[];
  createdAt: string;
  updatedAt: string;
}

export interface Guest {
  id: string;
  weddingId: string;
  name: string;
  contactEmail: string | null;
  contactPhone: string | null;
  invitedBy: InvitedBy;
  invitations: GuestInvitation[];
  createdAt: string;
  updatedAt: string;
}

export interface GuestInvitation {
  invitationId: string;
  event: { id: string; name: string; eventDatetime: string };
  status: InvitationStatus;
}

export interface Invitation {
  id: string;
  guestId: string;
  eventId: string;
  status: InvitationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface InvitationWithGuest extends Invitation {
  Guest?: { id: string; name: string; invitedBy: InvitedBy };
}

export interface Note {
  id: string;
  notableType: NotableType;
  notableId: string;
  userId: string | null;
  body: string;
  editedAt: string | null;
  author: { id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardEvent {
  id: string;
  name: string;
  eventDatetime: string;
  location: string;
  counts: {
    total: number;
    newlyAdded: number;
    invited: number;
    accepted: number;
    declined: number;
  };
}

export interface SummaryNote {
  id: string;
  body: string;
  createdAt: string;
}

export interface SummaryInvitation {
  invitationId: string;
  eventId: string;
  eventName: string;
  status: InvitationStatus;
}

export interface SummaryEvent {
  id: string;
  name: string;
  eventDatetime: string;
  location: string;
  counts: {
    total: number;
    newlyAdded: number;
    invited: number;
    accepted: number;
    declined: number;
  };
  notes: SummaryNote[];
}

export interface SummaryGuest {
  id: string;
  name: string;
  invitedBy: InvitedBy;
  contactEmail: string | null;
  invitations: SummaryInvitation[];
  notes: SummaryNote[];
}

export interface WeddingSummary {
  events: SummaryEvent[];
  guests: SummaryGuest[];
  weddingNotes: SummaryNote[];
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Array<{ field: string; message: string }>;
}
