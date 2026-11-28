import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Container from "@mui/material/Container";
// LOCAL CUSTOM COMPONENT

import LogoSection from "./components/logo";
import AboutLinks from "./components/about-links";
import SocialLinks from "./components/social-links";
import CustomerCareLinks from "./components/customer-care-links";
// GLOBAL CUSTOM COMPONENTS

import { Paragraph } from "@/components/theme/Typography";
// STYLED COMPONENTS

import { Heading } from "./styles";
import { address, phone } from '@/lib/settings'
export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: "#222935",

        mb: {
          sm: 0,
          xs: 0
        }
      }}>
      <Box
        component={Container}
        sx={{
          color: "white",
          overflow: "hidden",

          py: {
          sm: 10,
          xs: 4
        }
        }}>
        <Grid container spacing={3}>
          <Grid
            size={{
              lg: 4,
              md: 6,
              sm: 6,
              xs: 12
            }}>
            <LogoSection />
          </Grid>

          {
          /* ABOUT US LINKS */
        }
          <Grid
            size={{
              lg: 2,
              md: 6,
              sm: 6,
              xs: 12
            }}>
            <AboutLinks />
          </Grid>

          {
          /* CUSTOMER CARE LINKS */
        }
        {/*
          <Grid item lg={3} md={6} sm={6} xs={12}>
            <CustomerCareLinks />
          </Grid>
          */
        }

          {
          /* CONTACT & SOCIAL LINKS */
        }
          <Grid
            size={{
              lg: 3,
              md: 6,
              sm: 6,
              xs: 12
            }}>
            {
            /* CONTACT INFORMATION */
          }
            <Heading>Контакты</Heading>

            <Paragraph sx={{ py: 0.6 }} color="grey.500">
              {address}
            </Paragraph>

            <Paragraph sx={{ py: 0.6, mb: 2 }} color="grey.500">
              Телефон: <a href={`tel:${phone}`}>{phone}</a>
            </Paragraph>

            {
            /* SOCIAL LINKS WITH ICON */
          }
            <SocialLinks />
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}
