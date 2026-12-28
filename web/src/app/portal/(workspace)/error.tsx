"use client";
export default function PortalError({ reset }: { reset: () => void }) {
  return (
    <section className="rb-panel space-y-4">
      <h1 className="text-lg font-bold">Không tải được dữ liệu</h1>
      <p>Kiểm tra kết nối rồi thử lại. Nếu vẫn gặp lỗi, báo Lead kiểm tra cấu hình Portal.</p>
      <button className="rb-primary" onClick={reset}>
        Thử lại
      </button>
    </section>
  );
}
