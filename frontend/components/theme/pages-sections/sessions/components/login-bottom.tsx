import { Fragment } from "react";
import BoxLink from "./box-link";
import { FlexBox, FlexRowCenter } from "@/components/theme/flex-box";
export default function LoginBottom() {
  return <Fragment>
      {
      /* DON'T HAVE ACCOUNT AREA */
    }
      <FlexRowCenter sx={{ gap: 1, my: 3 }}>
        Ещё не регистрировались?
        <BoxLink title="Зарегистрируйтесь" href="/register" />
      </FlexRowCenter>

      {
      /* FORGET YOUR PASSWORD AREA */
    }
      <FlexBox sx={{ gap: 1, py: 2, borderRadius: 1, justifyContent: "center", bgcolor: "grey.200" }}>
        Forgot your password?
        <BoxLink title="Reset It" href="/reset-password" />
      </FlexBox>
    </Fragment>;
}
