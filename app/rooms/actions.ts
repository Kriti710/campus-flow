"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { sendBookingConfirmationEmail } from "@/lib/gmail";

export async function bookRoom(roomId: string, formData: FormData) {
  const date = String(formData.get("date") || "");
  const startHour = Number(formData.get("start_hour"));
  const endHour = Number(formData.get("end_hour"));
  const purpose = String(formData.get("purpose") || "").slice(0, 200) || null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=/rooms/${roomId}`);
  }

  if (!date || !Number.isFinite(startHour) || !Number.isFinite(endHour) || endHour <= startHour) {
    redirect(`/rooms/${roomId}?date=${date}&error=${encodeURIComponent("Pick a valid time slot.")}`);
  }

  const { error } = await supabase.from("bookings").insert({
    room_id: roomId,
    user_id: user.id,
    booking_date: date,
    start_hour: startHour,
    end_hour: endHour,
    purpose,
    status: "confirmed",
  });

  if (error) {
    const message =
      error.code === "23P01"
        ? "That slot was just taken — pick another."
        : error.message;
    redirect(`/rooms/${roomId}?date=${date}&error=${encodeURIComponent(message)}`);
  }

  const { data: room } = await supabase
    .from("rooms")
    .select("name, building")
    .eq("id", roomId)
    .single();

  if (room && user.email) {
    await sendBookingConfirmationEmail(
      user.email,
      { booking_date: date, start_hour: startHour, end_hour: endHour },
      room,
    ).catch(() => null);
  }

  revalidatePath("/bookings");
  redirect("/bookings?booked=1");
}
