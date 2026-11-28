import { Fragment } from "react";

// STYLED COMPONENTS
import { Dot, DotList } from "../styles";
// ==============================================================


// ==============================================================
export default function CarouselDots({
  dotColor,
  ...props
}: { dotColor?: string; sx?: import('@mui/material/styles').SxProps }) {
  return {
    customPaging: () => <Dot dotColor={dotColor} />,
    appendDots: (dots: React.ReactNode) => <Fragment>
        <DotList {...props}>
          {dots}
        </DotList>
      </Fragment>
  };
}
