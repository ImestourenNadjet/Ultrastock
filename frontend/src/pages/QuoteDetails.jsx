import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { getQuoteById , updateQuoteStatus } from "../features/quotes/quoteSlice";
import { createInvoiceFromQuote } from "../features/invoices/invoiceSlice";
import {
  Box,
  Paper,
  Typography,
  Divider,
   Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
   Chip,
    Button,
} from "@mui/material";
const QuoteDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const dispatch = useDispatch();

  const { quoteDetails, loading } = useSelector(
    (state) => state.quotes
  );

  useEffect(() => {
    dispatch(getQuoteById(id));
  }, [dispatch, id]);

  if (loading) {
    return <Typography>Chargement...</Typography>;
  }

  if (!quoteDetails) {
    return <Typography>Devis introuvable</Typography>;
  }
   const getStatusColor = (status) => {
  switch (status) {
    case "accepted":
      return "success";

    case "rejected":
      return "error";

    case "sent":
      return "warning";

    case "viewed":
      return "info";

    case "expired":
      return "default";

    default:
      return "default";
  }
};
const getStatusLabel = (status) => {
  switch (status) {
    case "draft":
      return "Brouillon";

    case "sent":
      return "Envoyé";

    case "viewed":
      return "Vu";

    case "accepted":
      return "Accepté";

    case "rejected":
      return "Refusé";

    case "expired":
      return "Expiré";

    default:
      return status;
  }
};


  return (
    <Box sx={{ p: 3 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" fontWeight="bold">
          {quoteDetails.quoteNumber}
        </Typography>
        <Box
  sx={{
    display: "flex",
    gap: 2,
    mt: 2,
    mb: 2,
    flexWrap: "wrap",
  }}
>
  <Box>
  <Typography
    component="span"
    sx={{ mr: 1 }}
  >
    <strong>Statut :</strong>
  </Typography>
  <Chip
    label={getStatusLabel(quoteDetails.status)}
    color={getStatusColor(quoteDetails.status)}
  />
</Box>

  <Typography>
    <strong>Date émission :</strong>{" "}
    {new Date(
      quoteDetails.issueDate
    ).toLocaleDateString()}
  </Typography>

  <Typography>
    <strong>Date expiration :</strong>{" "}
    {quoteDetails.expiryDate
      ? new Date(
          quoteDetails.expiryDate
        ).toLocaleDateString()
      : "-"}
  </Typography>
</Box>
<Box
  sx={{
    display: "flex",
    gap: 2,
    mt: 3,
    mb: 3,
  }}
>
{quoteDetails.status === "draft" && (
  <Button
    variant="contained"
    color="warning"
    onClick={async () => {
      await dispatch(
        updateQuoteStatus({
          id: quoteDetails._id,
          status: "sent",
        })
      );

      dispatch(getQuoteById(id));
    }}
  >
    Envoyer
  </Button>
)}

{(quoteDetails.status === "sent" || quoteDetails.status === "viewed") && (
  <>
    <Button
      variant="contained"
      color="info"
      onClick={async () => {
        await dispatch(
          updateQuoteStatus({
            id: quoteDetails._id,
            status: "viewed",
          })
        );

        dispatch(getQuoteById(id));
      }}
    >
      Marquer comme vu
    </Button>

    <Button
      variant="contained"
      color="success"
      onClick={async () => {
        await dispatch(
          updateQuoteStatus({
            id: quoteDetails._id,
            status: "accepted",
          })
        );

        dispatch(getQuoteById(id));
      }}
    >
      Accepter
    </Button>

    <Button
      variant="contained"
      color="error"
      onClick={async () => {
        await dispatch(
          updateQuoteStatus({
            id: quoteDetails._id,
            status: "rejected",
          })
        );

        dispatch(getQuoteById(id));
      }}
    >
      Refuser
    </Button>

    <Button
      variant="outlined"
      color="secondary"
      onClick={async () => {
        await dispatch(
          updateQuoteStatus({
            id: quoteDetails._id,
            status: "expired",
          })
        );

        dispatch(getQuoteById(id));
      }}
    >
      Marquer comme expiré
    </Button>
  </>
)}

{quoteDetails.status === "accepted" && (
  <Button
    variant="contained"
    color="primary"
    onClick={async () => {
      const resultAction = await dispatch(createInvoiceFromQuote(quoteDetails._id));

      if (createInvoiceFromQuote.fulfilled.match(resultAction)) {
        navigate(`/invoices/${resultAction.payload._id}`);
      } else {
        alert(resultAction.payload || "Impossible de créer la facture pour ce devis.");
      }
    }}
  >
    Créer la facture
  </Button>
)}
</Box>
<Divider sx={{ my: 3 }} />

<Box
  sx={{
    display: "flex",
    gap: 2,
    flexWrap: "wrap",
  }}
>
  <Button
    variant="outlined"
    color="secondary"
    onClick={() =>
      window.open(
        `http://localhost:5000/api/quotes/pdf/${quoteDetails._id}`,
        "_blank"
      )
    }
  >
    Télécharger PDF
  </Button>
</Box>

        <Divider sx={{ my: 3 }} />

        <Typography variant="h6">
          Client :
        </Typography>

        <Typography>
          {quoteDetails.client?.companyName}
        </Typography>
        <Divider sx={{ my: 3 }} />

<Typography
  variant="h6"
  gutterBottom
>
  Produits / Prestations
</Typography>

<TableContainer component={Paper}>
  <Table>
    <TableHead>
      <TableRow>
        <TableCell>Produit</TableCell>
        <TableCell>Qté</TableCell>
        <TableCell>Prix</TableCell>
        <TableCell>TVA</TableCell>
        <TableCell>Total</TableCell>
      </TableRow>
    </TableHead>

    <TableBody>
      {quoteDetails.items?.map(
        (item, index) => (
          <TableRow key={index}>
            <TableCell>
              {item.description}
            </TableCell>

            <TableCell>
              {item.quantity}
            </TableCell>

            <TableCell>
              {item.price}{" "}
              {quoteDetails.currency}
            </TableCell>

            <TableCell>
              {item.taxRate}%
            </TableCell>

            <TableCell>
              {item.quantity *
                item.price}{" "}
              {quoteDetails.currency}
            </TableCell>
          </TableRow>
        )
      )}
    </TableBody>
  </Table>
</TableContainer>
<Divider sx={{ my: 3 }} />

<Typography variant="h6">
  Résumé
</Typography>

<Typography>
  Sous-total :
  {" "}
  {quoteDetails.subtotal}
  {" "}
  {quoteDetails.currency}
</Typography>

<Typography>
  TVA :
  {" "}
  {quoteDetails.taxAmount}
  {" "}
  {quoteDetails.currency}
</Typography>

<Typography
  variant="h5"
  fontWeight="bold"
>
  Total :
  {" "}
  {quoteDetails.totalAmount}
  {" "}
  {quoteDetails.currency}
</Typography>


<Divider sx={{ my: 3 }} />

<Typography
  variant="h6"
  gutterBottom
>
  Conditions de paiement
</Typography>

<Typography>
  {quoteDetails.paymentTerms ||
    "Aucune condition renseignée"}
</Typography>

<Divider sx={{ my: 3 }} />

<Typography
  variant="h6"
  gutterBottom
>
  Notes
</Typography>

<Typography>
  {quoteDetails.notes ||
    "Aucune note"}
</Typography>
      </Paper>
    </Box>
  );
};

export default QuoteDetails;