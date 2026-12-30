import { getPortalViewer } from "@/lib/portal/auth";
import { createClient } from "@/lib/supabase/server";
import { memberCards, decodeShowcase } from "@/lib/member-showcase";
import { ShowcaseEditor } from "@/components/portal/ShowcaseEditor";

export default async function ProfileSettings() {
  const viewer = await getPortalViewer();
  if (!viewer || viewer.profile.must_change_password) return null;
  const db = await createClient();
  const { data, error } = await db
    .from("member_showcases")
    .select("slug,content,updated_at")
    .eq("owner_id", viewer.profile.id)
    .maybeSingle();
  if (error || !data || !memberCards(data.slug).length)
    return (
      <section className="rb-panel space-y-3">
        <h1>Hồ sơ công khai</h1>
        <p role="alert">
          {error
            ? "Chưa tải được hồ sơ. Hãy thử lại hoặc liên hệ Lead để kiểm tra kết nối."
            : "Tài khoản chưa được liên kết với thẻ thành viên. Hãy liên hệ Lead."}
        </p>
      </section>
    );
  let published = null;
  try {
    if (data.content) published = decodeShowcase(data.content);
  } catch {
    return <p role="alert">Hồ sơ không hợp lệ. Hãy liên hệ Lead để kiểm tra trước khi cập nhật.</p>;
  }
  return (
    <ShowcaseEditor
      key={viewer.profile.id}
      slug={data.slug}
      stamp={data.updated_at}
      published={published}
    />
  );
}
