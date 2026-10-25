import { useState, useEffect} from "react";
import { useDispatch } from "react-redux";
import { createProduct, updateProduct} from "./productSlice";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
} from "@mui/material";
export default function ProductForm({
  open,
  onClose,
  editProduct,
}) {

  const dispatch = useDispatch();

  const [form, setForm] = useState({
    name: "",
    sku: "",
    description: "",
    price: "",
    taxRate: 19,
    category: "General",
  });

useEffect(() => {
  if (editProduct) {
    setForm({
      name: editProduct.name || "",
      sku: editProduct.sku || "",
      description: editProduct.description || "",
      price: editProduct.price || "",
      taxRate: editProduct.taxRate || 19,
      category: editProduct.category || "General",
    });
  } else {
    setForm({
      name: "",
      sku: "",
      description: "",
      price: "",
      taxRate: 19,
      category: "General",
    });
  }
}, [editProduct]);


 const handleSubmit = (e) => {
  e.preventDefault();

  const data = {
    ...form,
    price: Number(form.price),
    taxRate: Number(form.taxRate),
  };

  if (editProduct) {
    dispatch(
      updateProduct({
        id: editProduct._id,
        data,
      })
    );
  } else {
    dispatch(createProduct(data));
  }

  onClose();

  setForm({
    name: "",
    sku: "",
    description: "",
    price: "",
    taxRate: 19,
    category: "General",
  });
};

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>
  {editProduct
    ? "Modifier produit"
    : "Nouveau produit"}
</DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent>

          <TextField
            fullWidth
            label="Nom"
            margin="normal"
            value={form.name}
            onChange={(e) =>
              setForm({
                ...form,
                name: e.target.value,
              })
            }
          />

          <TextField
            fullWidth
            label="SKU"
            margin="normal"
            value={form.sku}
            onChange={(e) =>
              setForm({
                ...form,
                sku: e.target.value,
              })
            }
          />

          <TextField
            fullWidth
            label="Description"
            margin="normal"
            value={form.description}
            onChange={(e) =>
              setForm({
                ...form,
                description: e.target.value,
              })
            }
          />

          <TextField
            fullWidth
            type="number"
            label="Prix"
            margin="normal"
            value={form.price}
            onChange={(e) =>
              setForm({
                ...form,
                price: e.target.value,
              })
            }
          />

          <TextField
            fullWidth
            type="number"
            label="TVA"
            margin="normal"
            value={form.taxRate}
            onChange={(e) =>
              setForm({
                ...form,
                taxRate: e.target.value,
              })
            }
          />

          <TextField
            select
            fullWidth
            label="Catégorie"
            margin="normal"
            value={form.category}
            onChange={(e) =>
              setForm({
                ...form,
                category: e.target.value,
              })
            }
          >
            <MenuItem value="General">
              General
            </MenuItem>

            <MenuItem value="Informatique">
              Informatique
            </MenuItem>

            <MenuItem value="Services">
              Services
            </MenuItem>
          </TextField>

        </DialogContent>

        <DialogActions>
          <Button onClick={onClose}>
            Annuler
          </Button>

          <Button
  type="submit"
  variant="contained"
>
  {editProduct
    ? "Mettre à jour"
    : "Créer"}
</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}