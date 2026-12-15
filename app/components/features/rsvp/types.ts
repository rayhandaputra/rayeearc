export type AttendanceValue = 'hadir' | 'tidak' | 'ragu';

export type RsvpActionResult = {
  ok?: boolean;
  error?: string;
  rsvp?: {
    id: string;
    guestName: string;
    attendance: AttendanceValue;
    guestCount: number;
    message?: string;
  };
};
