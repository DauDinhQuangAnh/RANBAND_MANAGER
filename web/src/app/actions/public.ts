"use server";

import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { SuggestionCategory } from "@/types/database";

export interface SuggestionActionResult {
  ok: boolean;
  message: string;
}

const ALLOWED_CATEGORIES: ReadonlySet<string> = new Set([
  "review_place",
  "song_request",
  "other",
]);

export async function submitSuggestionAction(
  _prev: SuggestionActionResult | null,
  formData: FormData
): Promise<SuggestionActionResult> {
  const rawCategory = String(formData.get("category") ?? "review_place").trim();
  const senderName = String(formData.get("sender_name") ?? "").trim() || "Khán giả Rắn Band";
  const content = String(formData.get("content") ?? "").trim();
  const locationHint = String(formData.get("location_hint") ?? "").trim();

  if (!ALLOWED_CATEGORIES.has(rawCategory)) {
    return { ok: false, message: "Loại đề xuất không hợp lệ." };
  }
  if (content.length < 3 || content.length > 600) {
    return { ok: false, message: "Nội dung đề xuất cần từ 3 đến 600 ký tự nhé!" };
  }
  if (senderName.length > 80 || locationHint.length > 120) {
    return { ok: false, message: "Tên hoặc địa chỉ quá dài, rút gọn giúp tụi mình nha." };
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      message:
        "Hộp thư đang chờ kết nối Supabase (Mốc 4). Khi nối database xong, đề xuất của bạn sẽ lưu thẳng về Cổng nội bộ Rắn Band!",
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("public_suggestions").insert({
      category: rawCategory as SuggestionCategory,
      sender_name: senderName,
      content,
      location_hint: locationHint,
    });

    if (error) {
      return { ok: false, message: "Không gửi được đề xuất lúc này, thử lại sau chút nhé!" };
    }

    return {
      ok: true,
      message: "Đã nhận kèo! Cả 12 đứa Rắn Band sẽ đọc trong Cổng nội bộ ngay.",
    };
  } catch {
    return { ok: false, message: "Có lỗi kết nối tạm thời, bạn thử gửi lại giúp tụi mình nhé." };
  }
}
