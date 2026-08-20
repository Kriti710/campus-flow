"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { sendBookingCancellationEmail } from "@/lib/gmail";

export async function cancelBooking(bookingId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: booking } = await supabase
    .from("bookings")
    .select("booking_date, start_hour, end_hour, rooms(name)")
    .eq("id", bookingId)
    .single();

  const { error } = await supabase
    .from("bookings")
    .update({ status: "cancelled" })
    .eq("id", bookingId);

  if (!error && booking && user.email) {
    const room = Array.isArray(booking.rooms) ? booking.rooms[0] : booking.rooms;
    if (room) {
      await sendBookingCancellationEmail(
        user.email,
        booking,
        room,
      ).catch(() => null);
    }
  }

  revalidatePath("/bookings");
}
