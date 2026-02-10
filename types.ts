
export type MemberStatus = 'সদস্য' | 'কর্মী' | 'সহযোগী সদস্য' | 'নিষ্ক্রিয়';
export type BookStatus = 'ধারিত' | 'ফেরত';
export type Language = 'bn' | 'en' | 'ar';

export interface Member {
  id: string;
  serial: string;
  name: string;
  mobile: string;
  position: string;
  type: MemberStatus;
  photoUrl?: string;
  reason?: string;
  comments?: string;
  joinedDate: string;
  lastUpdated: string;
}

export interface Donation {
  id: string;
  memberId: string;
  memberName: string;
  amount: number;
  date: string;
  comment?: string;
  timestamp: string;
}

export interface BookRecord {
  id: string;
  memberId: string;
  memberName: string;
  bookTitle: string;
  issueDate: string;
  returnDate?: string;
  notes?: string;
  status: BookStatus;
  timestamp: string;
}

export interface Activity {
  id: string;
  type: 'member' | 'donation' | 'book' | 'system';
  message: string;
  timestamp: number;
}

export type ViewType = 'dashboard' | 'members' | 'donations' | 'books';

export interface Translation {
  title: string;
  dashboard: string;
  members: string;
  donations: string;
  books: string;
  totalMembers: string;
  monthlyDonation: string;
  bookHolders: string;
  activeMembers: string;
  recentActivity: string;
  quickActions: string;
  newMember: string;
  addDonation: string;
  issueBook: string;
  printReport: string;
}
