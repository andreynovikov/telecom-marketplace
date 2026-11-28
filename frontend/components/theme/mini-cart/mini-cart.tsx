import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
// GLOBAL CUSTOM HOOK

import { useCart } from '@/lib/cart'
import { currency } from '@/lib'

// LOCAL CUSTOM COMPONENTS

import TopHeader from "./components/top-header";
import MiniCartItem from "./components/cart-item";
import EmptyCartView from "./components/empty-view";
import BottomActions from "./components/bottom-actions";
// GLOBAL CUSTOM COMPONENT

import Scrollbar from "@/components/theme/scrollbar";

// CUSTOM DATA MODEL


// =========================================================
export default function MiniCart({
  toggleSidenav
}: { toggleSidenav: () => void }) {
  const {
    push
  } = useRouter();
  const {
    cart,
    priceFactor,
    total,
    modify
  } = useCart();

  const handleCartAmountChange = (amount: number, product: number) => () => modify(product, amount)

  const handleNavigate = (path: string) => () => {
    toggleSidenav();
    push(path);
  };

  return (
    <Box
      sx={{
        width: "100%",
        minWidth: 380
      }}>
        {
        /* HEADING SECTION */
      }
        <TopHeader toggle={toggleSidenav} total={cart.length} />

        <Divider />

        <Box sx={{
          height: `calc(100vh - ${cart.length ? /*"207px"*/ "157px" : "75px"})`
        }}>
          {
          /* CART ITEM LIST */
        }
          {cart.length > 0 ? <Scrollbar>
              {cart.map(item => <MiniCartItem item={item} priceFactor={priceFactor} key={item.id} handleCartAmountChange={handleCartAmountChange} />)}
            </Scrollbar> : <EmptyCartView />}
        </Box>

        {
        /* CART BOTTOM ACTION BUTTONS */
      }
        {cart.length > 0 ? <BottomActions total={currency(total * priceFactor)} handleNavigate={handleNavigate} /> : null}
      </Box>
  );
}
