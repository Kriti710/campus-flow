"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { RoomStatus, RoomType, UserRole } from "@/lib/types";

function parseAmenities(raw: string) {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function createRoom(formData: FormData) {
  const supabase = await createClient();

  const payload = {
    name: String(formData.get("name") || "").trim(),
    description: String(formData.get("description") || "").trim() || null,
    building: String(formData.get("building") || "").trim() || null,
    capacity: Number(formData.get("capacity")) || 0,
    room_type: String(formData.get("room_type") || "meeting_room") as RoomType,
    amenities: parseAmenities(String(formData.get("amenities") || "")),
    image_url: String(formData.get("image_url") || "").trim() || null,
    status: String(formData.get("status") || "active") as RoomStatus,
  };

  const { error } = await supabase.from("rooms").insert(payload);
  if (error) {
    redirect(`/admin/rooms/new?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/admin/rooms");
  revalidatePath("/rooms");
  redirect("/admin/rooms");
}

export async function updateRoom(roomId: string, formData: FormData) {
  const supabase = await createClient();

  const payload = {
    name: String(formData.get("name") || "").trim(),
    description: String(formData.get("description") || "").trim() || null,
    building: String(formData.get("building") || "").trim() || null,
    capacity: Number(formData.get("capacity")) || 0,
    room_type: String(formData.get("room_type") || "meeting_room") as RoomType,
    amenities: parseAmenities(String(formData.get("amenities") || "")),
    image_url: String(formData.get("image_url") || "").trim() || null,
    status: String(formData.get("status") || "active") as RoomStatus,
  };

  const { error } = await supabase.from("rooms").update(payload).eq("id", roomId);
  if (error) {
    redirect(`/admin/rooms/${roomId}/edit?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/admin/rooms");
  revalidatePath("/rooms");
  redirect("/admin/rooms");
}

export async function deleteRoom(roomId: string) {
  const supabase = await createClient();
  await supabase.from("rooms").delete().eq("id", roomId);
  revalidatePath("/admin/rooms");
  revalidatePath("/rooms");
}

export async function updateUserRole(userId: string, formData: FormData) {
  const role = String(formData.get("role") || "student") as UserRole;
  const supabase = await createClient();
  await supabase.from("profiles").update({ role }).eq("id", userId);
  revalidatePath("/admin/users");
}
