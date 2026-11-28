import { buildCategoryTree, type MenuItem } from '@/lib/category-tree'
import { Fragment, useState, useEffect } from "react"
import Box from "@mui/material/Box"
import Drawer from "@mui/material/Drawer"
import IconButton from "@mui/material/IconButton"
// MUI ICON COMPONENTS

import Menu from "@mui/icons-material/Menu"
import Clear from "@mui/icons-material/Clear"
// GLOBAL CUSTOM COMPONENT

import Scrollbar from "@/components/theme/scrollbar"
// RENDER MENU LEVEL FUNCTION

import { renderLevels } from "./render-levels"
// NAVIGATION DATA LIST

import { getCategories as getServiceCategories } from '@/components/service/category/queries'
import { getServices } from '@/components/service/queries'
import { getCategories as getProductCategories } from '@/components/product/category/queries'

export default function MobileMenu() {
  const [openDrawer, setOpenDrawer] = useState(false)
  const [navigation, setNavigation] = useState<MenuItem[]>([])

  useEffect(() => {
    (async () => {
      const [serviceCategories, productCategories] = await Promise.all([
        getServiceCategories(),
        getProductCategories(),
      ])
      const { tree: servicesTree, refs } = buildCategoryTree(serviceCategories)
      const { tree: productsTree } = buildCategoryTree(productCategories, category => `/category/${category.id}`)

      await Promise.all(serviceCategories.map(async ({ id }) => {
        const services = await getServices([{ field: 'category_id', value: id }])
        refs.get(id)?.children.push(...services.map(service => ({
          name: service.short_name,
          path: `/service/${service.id}`,
        })))
      }))

      setNavigation([
        {
          name: 'Услуги',
          children: servicesTree
        },
        {
          name: 'Товары',
          children: productsTree
        },
        {
          name: 'О нас',
          children: [{
            name: 'Контакты',
            path: '/legal/contacts'
          }, {
            name: 'Политика конфиденциальности',
            path: '/legal/privacy-policy'
          }]
        }
      ])
    })()
  }, [])

  const handleClose = () => setOpenDrawer(false)

  console.log(navigation)

  return (
    <Fragment>
      <IconButton onClick={() => setOpenDrawer(true)} sx={{
        flexShrink: 0,
        color: "grey.600"
      }}>
        <Menu />
      </IconButton>

      <Drawer anchor="left" open={openDrawer} onClose={handleClose} sx={{
        zIndex: 15001
      }}>
        <Box
          sx={{
            width: "100vw",
            height: "100%",
            position: "relative"
          }}>
          <Scrollbar autoHide={false} sx={{
            height: "100vh"
          }}>
            <Box
              sx={{
                px: 5,
                py: 8,
                maxWidth: 500,
                margin: "auto",
                position: "relative",
                height: "100%"
              }}>
              {
                /* CLOSE BUTTON */
              }
              <IconButton onClick={handleClose} sx={{
                position: "absolute",
                right: 30,
                top: 15
              }}>
                <Clear fontSize="small" />
              </IconButton>

              {
                /* MULTI LEVEL MENU RENDER */
              }
              {renderLevels(navigation, handleClose)}
            </Box>
          </Scrollbar>
        </Box>
      </Drawer>
    </Fragment>
  );
}
