import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createQuote } from "./quoteSlice";
import { getClients } from "../clients/clientSlice";
import { getProducts } from "../products/productSlice";

import {
  Box,
  Paper,
  Typography,
  TextField,
  MenuItem,
  Button,
  Grid,
  Alert,
} from "@mui/material";
const QuoteForm = ({ onSuccess }) => {
  const dispatch = useDispatch();

  const { clients } = useSelector((state) => state.clients);

  const { products } = useSelector((state) => state.products);

  const [client, setClient] = useState("");

  const [items, setItems] = useState([
    {
      product: "",
      description: "",
      quantity: 1,
      price: 0,
      taxRate: 19,

    },
  ]);

  const [expiryDate, setExpiryDate] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("");
  const [currency, setCurrency] = useState("DZD");
  const [formError, setFormError] = useState("");

   useEffect(() => {
    dispatch(getClients());
    dispatch(getProducts());
  }, [dispatch]);

  // total correct multi-items
  const total = items.reduce(
    (sum, item) =>
      sum + Number(item.quantity || 0) * Number(item.price || 0),
    0
  );

  // update item
  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    setItems(updated);
  };

  const addItem = () => {
    setItems([
      ...items,
      { product: "",
    description: "",
    quantity: 1,
    price: 0,
    taxRate: 19, },
    ]);
  };

  const removeItem = (index) => {
    const updated = [...items];
    updated.splice(index, 1);
    setItems(updated);
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setFormError("");

  if (!client) {
    setFormError("Veuillez sélectionner un client avant de créer le devis.");
    return;
  }

  if (!Array.isArray(items) || items.length === 0) {
    setFormError("Ajoutez au moins une ligne de devis pour continuer.");
    return;
  }

  for (const [index, item] of items.entries()) {
    if (!item.product) {
      setFormError(`La ligne ${index + 1} n'a pas de produit sélectionné.`);
      return;
    }

    if (!item.description?.trim()) {
      setFormError(`La ligne ${index + 1} doit avoir une description.`);
      return;
    }

    if (!Number(item.quantity) || Number(item.quantity) <= 0) {
      setFormError(`La quantité de la ligne ${index + 1} doit être supérieure à 0.`);
      return;
    }

    if (Number(item.price) < 0) {
      setFormError(`Le prix de la ligne ${index + 1} est invalide.`);
      return;
    }
  }

   // Validation date expiration
  const today = new Date();
today.setHours(0, 0, 0, 0);

const expiry = new Date(expiryDate);
expiry.setHours(0, 0, 0, 0);

if (expiryDate && expiry < today) {
  setFormError("La date d'expiration ne peut pas être dans le passé.");
  return;
}

  try {
    await dispatch(
      createQuote({
        client,
        items,
        expiryDate,
        notes,
        paymentTerms,
        currency,
      })
    ).unwrap();

    setFormError("");

    // reset form
    setClient("");
    setItems([
      {
        product: "",
        description: "",
        quantity: 1,
        price: 0,
        taxRate: 19,
      },
    ]);
    setExpiryDate("");
    setNotes("");
    setPaymentTerms("");
    setCurrency("DZD");

    if (onSuccess) onSuccess();
  } catch (err) {
    setFormError(err?.message || "Une erreur est survenue lors de la création du devis.");
  }
};

  return (
  <Box sx={{ maxWidth: 1200, mx: "auto", p: 3 }}>

    {formError && (
      <Alert severity="error" sx={{ mb: 2 }}>
        {formError}
      </Alert>
    )}

    <form onSubmit={handleSubmit}>
      {/* Informations devis */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" mb={2}>
          Informations du devis
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              select
              fullWidth
              label="Client"
              value={client}
              onChange={(e) =>
                setClient(e.target.value)
              }
              required
            >
              {clients.map((c) => (
                <MenuItem
                  key={c._id}
                  value={c._id}
                >
                  {c.companyName}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              type="date"
              label="Date expiration"
              InputLabelProps={{
                shrink: true,
              }}
              value={expiryDate}
              onChange={(e) =>
                setExpiryDate(e.target.value)
              }
            />
          </Grid>

          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              label="Devise"
              value={currency}
              onChange={(e) =>
                setCurrency(e.target.value)
              }
            >
              <MenuItem value="DZD">
                DZD
              </MenuItem>
              <MenuItem value="EUR">
                EUR
              </MenuItem>
              <MenuItem value="USD">
                USD
              </MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Paper>

      {/* Prestations */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" mb={2}>
          Prestations
        </Typography>

        {items.map((item, index) => (
          <Box
            key={index}
            sx={{
              display: "flex",
              gap: 2,
              mb: 2,
              flexWrap: "wrap",
            }}
          >
            <TextField
  select
  label="Produit"
  sx={{ flex: 2 }}
  value={item.product}
  onChange={(e) => {
    const selectedProduct =
      products.find(
        (p) => p._id === e.target.value
      );
       if (!selectedProduct) return;

    const updated = [...items];

    updated[index].product =
      selectedProduct._id;

    updated[index].description =
      selectedProduct.name;

    updated[index].price =
      selectedProduct.price;

    updated[index].taxRate =
      selectedProduct.taxRate;

    setItems(updated);
  }}
>
  {products
    .filter((p) => p.isActive)
    .map((product) => (
      <MenuItem
        key={product._id}
        value={product._id}
      >
        {product.name}
      </MenuItem>
    ))}
</TextField>
<TextField
  label="Description"
  sx={{ flex: 2 }}
  value={item.description}
  InputProps={{
    readOnly: true,
  }}
/>

            <TextField
              label="Qté"
              type="number"
              sx={{ width: 120 }}
              value={item.quantity}
              onChange={(e) =>
                handleItemChange(
                  index,
                  "quantity",
                  e.target.value
                )
              }
            />

            <TextField
              label="Prix"
              type="number"
              sx={{ width: 150 }}
              value={item.price}
              InputProps={{
    readOnly: true,
  }}
              onChange={(e) =>
                handleItemChange(
                  index,
                  "price",
                  e.target.value
                )
              }
            />

            <Button
              variant="outlined"
              color="error"
              onClick={() =>
                removeItem(index)
              }
            >
              Supprimer
            </Button>
          </Box>
        ))}

        <Button
          variant="contained"
          onClick={addItem}
        >
          + Ajouter une ligne
        </Button>
      </Paper>

      {/* Conditions paiement */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" mb={2}>
          Conditions de paiement
        </Typography>

        <TextField
          fullWidth
          multiline
          rows={3}
          placeholder="Paiement sous 30 jours..."
          value={paymentTerms}
          onChange={(e) =>
            setPaymentTerms(e.target.value)
          }
        />
      </Paper>

      {/* Notes */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" mb={2}>
          Notes
        </Typography>

        <TextField
          fullWidth
          multiline
          rows={4}
          placeholder="Informations complémentaires..."
          value={notes}
          onChange={(e) =>
            setNotes(e.target.value)
          }
        />
      </Paper>

      {/* Résumé */}
      <Paper
        sx={{
          p: 3,
          textAlign: "right",
        }}
      >
        <Typography
          variant="h5"
          fontWeight="bold"
          mb={2}
        >
          Total : {total} {currency}
        </Typography>

        <Button
          type="submit"
          variant="contained"
          size="large"
        >
          Créer le devis
        </Button>
      </Paper>
    </form>
  </Box>
);
};
export default QuoteForm;
