"use client";

import { forwardRef } from "react";
import { useTheme } from "@mui/material/styles";
import SlickCarousel, { type Settings } from "react-slick";

// LOCAL CUSTOM COMPONENTS
import CarouselDots from "./components/carousel-dots";
import CarouselArrows from "./components/carousel-arrows";
// SLICK CAROUSEL CSS

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
// STYLED COMPONENT

import { RootStyle } from "./styles";
// ==============================================================


// ==============================================================
interface CarouselProps extends Settings {
  dotColor?: string
  children: React.ReactNode
  arrowStyles?: import('@mui/material/styles').SxProps
  dotStyles?: import('@mui/material/styles').SxProps
  spaceBetween?: number
}

const Carousel = forwardRef<SlickCarousel, CarouselProps>((props, ref) => {
  const {
    dotColor,
    children,
    arrowStyles,
    dots = false,
    arrows = true,
    slidesToShow = 4,
    spaceBetween = 10,
    dotStyles = {
      mt: 4
    },
    ...others
  } = props;
  const theme = useTheme();
  const settings = {
    dots,
    arrows,
    slidesToShow,
    rtl: theme.direction === "rtl",
    ...CarouselArrows(arrowStyles),
    ...CarouselDots({
      dotColor,
      sx: dotStyles
    }),
    ...others
  };
  return <RootStyle space={spaceBetween}>
      <SlickCarousel ref={ref} {...settings}>
        {children}
      </SlickCarousel>
    </RootStyle>;
});
Carousel.displayName = "Carousel";
export default Carousel;
