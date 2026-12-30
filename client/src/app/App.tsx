import { Receipt } from "@/pages/receipt";
import { Shop } from "@/pages/shop";
import { useReceiptId } from "./useReceiptId";

export default function App() {
  const orderId = useReceiptId();

  return orderId ? <Receipt key={orderId} orderId={orderId} /> : <Shop />;
}
