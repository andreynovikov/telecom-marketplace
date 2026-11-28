
// MUI ICON COMPONENTS
import ArrowBack from "@mui/icons-material/ArrowBack";
import ArrowForward from "@mui/icons-material/ArrowForward";
// STYLED COMPONENT

import { ArrowButton } from "../styles";
// ==============================================================


// ==============================================================
type ArrowProps = import("react-slick").CustomArrowProps & { sx?: import("@mui/material/styles").SxProps };

function NextArrow({
  onClick,
  sx,
  className
}: ArrowProps) {
  const updatedClassName = (className ?? "").split(" ").filter(item => item !== "slick-next").join(" ");
  return <ArrowButton onClick={onClick} className={`next ${updatedClassName}`} sx={[{ right: 0 }, ...(Array.isArray(sx) ? sx : [sx ?? {}])]}>
      <ArrowForward fontSize="small" color="inherit" className="forward-icon" />
    </ArrowButton>;
}

function PrevArrow({
  onClick,
  sx,
  className
}: ArrowProps) {
  const updatedClassName = (className ?? "").split(" ").filter(item => item !== "slick-prev").join(" ");
  return <ArrowButton onClick={onClick} className={`prev ${updatedClassName}`} sx={[{ left: 0 }, ...(Array.isArray(sx) ? sx : [sx ?? {}])]}>
      <ArrowBack fontSize="small" color="inherit" className="back-icon" />
    </ArrowButton>;
}

export default function CarouselArrows(sx: import('@mui/material/styles').SxProps | undefined) {
  return {
    nextArrow: <NextArrow sx={sx} />,
    prevArrow: <PrevArrow sx={sx} />
  };
}
