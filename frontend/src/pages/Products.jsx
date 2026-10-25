import { Box, Card, CardContent, Chip, Stack, Typography } from "@mui/material";
import ProductList from "../features/products/ProductList";

const Products = () => {
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Card
        sx={{
          mb: 3,
          borderRadius: 4,
          background: "linear-gradient(135deg, #111827 0%, #7c3aed 42%, #c084fc 100%)",
          color: "#fff",
          boxShadow: "0 24px 60px rgba(124, 58, 237, 0.25)",
          border: "1px solid rgba(255,255,255,0.12)",
          position: "relative",
          overflow: "hidden",
          "&::after": {
            content: '""',
            position: "absolute",
            inset: 0,
            background: "radial-gradient(circle at top right, rgba(255,255,255,0.15), transparent 30%)",
          },
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, md: 3.25 }, position: "relative", zIndex: 1 }}>
          <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", md: "center" }} spacing={2}>
            <Box>
              <Typography variant="overline" sx={{ opacity: 0.85, letterSpacing: 1.6 }}>
                Catalogue
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                Produits
              </Typography>
            </Box>

            <Chip
              label="Catalogue actif"
              sx={{
                bgcolor: "rgba(255,255,255,0.12)",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.18)",
                fontWeight: 600,
              }}
            />
          </Stack>
        </CardContent>
      </Card>

      <ProductList />
    </Box>
  );
};

export default Products;