export type UserRole = "student" | "admin" | "council";

export interface Profile {
  id: string;
  email: string;
  name: string;
  student_id: string;
  role: UserRole;
  created_at: string;
}

// Notices
export interface Notice {
  id: number;
  title: string;
  content: string;
  category: "general" | "pinned" | "urgent";
  author_id: string;
  created_at: string;
  updated_at: string;
}

// Schedules
export interface Schedule {
  id: number;
  title: string;
  description: string | null;
  event_date: string;
  deadline: string | null;
  has_points: boolean;
  attend_points: number;
  absent_points: number;
  author_id: string;
  created_at: string;
}

export type AttendanceStatus = "attend" | "absent";

export interface ScheduleAttendance {
  id: number;
  schedule_id: number;
  user_id: string;
  status: AttendanceStatus;
  created_at: string;
}

// Points
export interface PointsLog {
  id: number;
  user_id: string;
  points: number;
  reason: string;
  granted_by: string | null;
  schedule_id: number | null;
  created_at: string;
}

export type WarningLevel = "safe" | "caution" | "warning" | "danger";

// Roommate
export type WakeTime = "before_7" | "7_to_9" | "after_9";
export type SleepTime = "before_22" | "22_to_24" | "after_24";
export type ShowerTime = "morning" | "evening" | "both";
export type CleaningFreq = "daily" | "twice_weekly" | "weekly" | "sometimes";
export type NoiseSensitivity = "very" | "normal" | "not";
export type MatchStatus = "pending" | "accepted" | "rejected";

export interface RoommateProfile {
  id: number;
  user_id: string;
  department: string | null;
  wake_time: WakeTime | null;
  sleep_time: SleepTime | null;
  sleep_habits: string[] | null;
  shower_time: ShowerTime | null;
  mbti: string | null;
  cleaning_freq: CleaningFreq | null;
  noise_sensitivity: NoiseSensitivity | null;
  smoking: boolean;
  bio: string | null;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface RoommateProfileWithUser extends RoommateProfile {
  profiles: Pick<Profile, "name" | "student_id">;
}

export interface RoommateMatch {
  id: number;
  requester_id: string;
  receiver_id: string;
  status: MatchStatus;
  created_at: string;
}

export interface RoommateRoom {
  id: number;
  user1_id: string;
  user2_id: string;
  created_at: string;
}

export interface RoomRule {
  id: number;
  room_id: number;
  content: string;
  created_by: string;
  created_at: string;
}

// Chat
export interface ChatRoom {
  id: number;
  match_id: number | null;
  created_at: string;
}

export interface Message {
  id: number;
  room_id: number;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

// Complaints
export type ComplaintCategory =
  | "facility"
  | "noise"
  | "hygiene"
  | "security"
  | "other";
export type ComplaintStatus = "received" | "reviewing" | "resolved" | "closed";

export interface Complaint {
  id: number;
  user_id: string;
  category: ComplaintCategory;
  title: string;
  content: string;
  is_anonymous: boolean;
  image_url: string | null;
  status: ComplaintStatus;
  created_at: string;
  updated_at: string;
}

export interface ComplaintResponse {
  id: number;
  complaint_id: number;
  responder_id: string;
  content: string;
  created_at: string;
}

// Group Delivery
export type GroupOrderStatus = "open" | "full" | "closed";

export interface GroupOrder {
  id: number;
  author_id: string;
  restaurant: string;
  order_app: string;
  delivery_fee: number;
  max_participants: number;
  meeting_place: string;
  order_deadline: string;
  status: GroupOrderStatus;
  created_at: string;
}

export interface GroupOrderParticipant {
  id: number;
  order_id: number;
  user_id: string;
  menu_item: string;
  created_at: string;
}
