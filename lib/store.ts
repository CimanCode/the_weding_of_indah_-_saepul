export type Guest = { id: number; code: string; name: string; phone: string; groupName: string };
export type Rsvp = { guestCode: string; status: "hadir" | "tidak" | "ragu"; pax: number };
export type Wish = { id: number; name: string; message: string; isHidden: boolean };

export const guests: Guest[] = [];
export const rsvps: Rsvp[] = [];
export const wishes: Wish[] = [];
