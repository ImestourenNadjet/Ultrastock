import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getProducts, toggleProductStatus } from "./productSlice";
import ProductForm from "./ProductForm";
import {
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";

const ProductList = () => {
  const dispatch = useDispatch();
  const { products, loading, error } = useSelector((state) => state.products);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);

  const filteredProducts = products.filter((product) =>
    product.name?.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    dispatch(getProducts());
  }, [dispatch]);

  if (loading) {
    return <Typography>Chargement...</Typography>;
  }

  if (error) {
    return <Typography color="error">{error}</Typography>;
  }

  return (
    <Box sx={{ p: 0 }}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ xs: "stretch", sm: "center" }} sx={{ mb: 3 }}>
        <TextField
          label="Rechercher un produit"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ minWidth: { xs: "100%", sm: 320 } }}
        />
        <Button
          variant="contained"
          onClick={() => setOpen(true)}
          sx={{ borderRadius: 2, px: 2.5, textTransform: "none", fontWeight: 700 }}
        >
          + Ajouter Produit
        </Button>
      </Stack>

      <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: "0 20px 50px rgba(15,23,42,0.06)", border: "1px solid rgba(148,163,184,0.12)" }}>
        <Table>
          <TableHead sx={{ backgroundColor: "#f8fafc" }}>
            <TableRow>
              <TableCell>Nom</TableCell>
              <TableCell>SKU</TableCell>
              <TableCell>Catégorie</TableCell>
              <TableCell>Prix</TableCell>
              <TableCell>TVA</TableCell>
              <TableCell>Statut</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredProducts.map((product) => (
              <TableRow key={product._id} hover>
                <TableCell>{product.name}</TableCell>
                <TableCell>{product.sku}</TableCell>
                <TableCell>{product.category}</TableCell>
                <TableCell>{product.price} DA</TableCell>
                <TableCell>{product.taxRate}%</TableCell>
                <TableCell>
                  <Chip
                    label={product.isActive ? "Active" : "Inactive"}
                    color={product.isActive ? "success" : "default"}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    <Button size="small" startIcon={<EditIcon />} onClick={() => { setEditProduct(product); setOpen(true); }}>
                      Modifier
                    </Button>
                    <Button
                      size="small"
                      color={product.isActive ? "warning" : "success"}
                      onClick={() => dispatch(toggleProductStatus(product._id))}
                    >
                      {product.isActive ? "Désactiver" : "Activer"}
                    </Button>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <ProductForm
        open={open}
        onClose={() => {
          setOpen(false);
          setEditProduct(null);
        }}
        editProduct={editProduct}
      />
    </Box>
  );
};

export default ProductList;
