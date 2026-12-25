const commitments = [
  {
    title: "Sản phẩm chính hãng",
    description: "Mỗi thiết bị đều có nguồn gốc rõ ràng, bảo hành theo chính sách nhà sản xuất.",
  },
  {
    title: "Kiểm tra trước khi gửi",
    description: "Đơn hàng được kiểm tra tình trạng hoạt động và đóng gói cẩn thận trước khi giao.",
  },
  {
    title: "Giao hàng nhanh toàn quốc",
    description: "Miễn phí vận chuyển cho đơn từ ngưỡng quy định, giao nhanh trong nội thành.",
  },
  {
    title: "Hỗ trợ tận tâm",
    description: "Đội ngũ sẵn sàng tư vấn chọn thiết bị phù hợp với phong cách chơi của bạn.",
  },
] as const;

export function TrustStrip() {
  return (
    <section aria-labelledby="home-trust-heading" className="bg-obsidian py-14 text-ivory sm:py-16">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <h2
          id="home-trust-heading"
          className="flex items-center gap-3 font-mono text-[0.65rem] font-medium tracking-[0.22em] text-champagne sm:text-xs"
        >
          <span aria-hidden="true" className="h-px w-6 shrink-0 bg-champagne" />
          CAM KẾT TỪ AIMBOT
        </h2>
        <ul
          role="list"
          className="mt-8 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4"
        >
          {commitments.map((item, index) => (
            <li key={item.title} className="border-t border-ivory/15 pt-5">
              <p className="font-mono text-[0.65rem] tracking-[0.2em] text-champagne">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-2 font-display text-2xl leading-tight font-medium tracking-[-0.01em]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-7 text-ivory/70">{item.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
