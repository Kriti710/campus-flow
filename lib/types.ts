export type UserRole = "student" | "faculty" | "admin";
export type RoomType =
  | "lecture_hall"
  | "lab_studio"
  | "meeting_room"
  | "moot_court"
  | "study_pod";
export type RoomStatus = "active" | "maintenance" | "inactive";
export type BookingStatus = "confirmed" | "cancelled" | "completed";

export interface Profile {
  id: string;
  full_name: string | null;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface Room {
  id: string;
  name: string;
  description: string | null;
  building: string | null;
  capacity: number;
  room_type: RoomType;
  amenities: string[];
  image_url: string | null;
  status: RoomStatus;
  created_at: string;
}

export interface Booking {
  id: string;
  room_id: string;
  user_id: string;
  booking_date: string;
  start_hour: number;
  end_hour: number;
  status: BookingStatus;
  purpose: string | null;
  created_at: string;
  rooms?: Room;
  profiles?: Profile;
}

export const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  lecture_hall: "Lecture Hall",
  lab_studio: "Lab / Studio",
  meeting_room: "Meeting Room",
  moot_court: "Moot Court",
  study_pod: "Study Pod",
};

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string; email: string };
        Update: Partial<Profile>;
      };
      rooms: {
        Row: Room;
        Insert: Partial<Room> & { name: string; capacity: number };
        Update: Partial<Room>;
      };
      bookings: {
        Row: Booking;
        Insert: Partial<Booking> & {
          room_id: string;
          user_id: string;
          booking_date: string;
          start_hour: number;
          end_hour: number;
        };
        Update: Partial<Booking>;
      };
    };
  };
}
