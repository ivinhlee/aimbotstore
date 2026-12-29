import type { Metadata } from "next";
import { CartView } from "@/components/shop/cart-view";
import { getSiteSettings } from "@/server/queries/public";
import "../purchase-theme.css";

const CART_DESCRIPTION =
  "Xem lại giỏ hàng aimbot: số lượng sản phẩm, tạm tính, phí vận chuyển dự kiến và tình trạng tồn kho trước khi tiến hành thanh toán.";

export const metadata: Metadata = {
  title: "Giỏ hàng",
  description: CART_DESCRIPTION,
  robots: { index: false, follow: false },
};

export default async function CartPage() {
  const siteSettings = await getSiteSettings();

  return (
    <div className="purchase-theme">
      <CartView siteSettings={siteSettings} />
    </div>
  );
}
