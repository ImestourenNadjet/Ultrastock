import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Button,
  Chip,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  LinearProgress,
  MenuItem,
  Paper,
  Select,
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

import api from "../api/axios";
import { getInvoiceById, updateInvoiceStatus } from "../features/invoices/invoiceSlice";

const InvoiceDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { invoiceDetails, loading } = useSelector((state) => state.invoices);
  const [payments, setPayments] = useState([]);
  const [paymentForm, setPaymentForm] = useState({
    amount: "",
    paymentMethod: "cash",
    reference: "",
    notes: "",
  });
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [reminderLoading, setReminderLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [emailStatus, setEmailStatus] = useState("idle");

  const loadPayments = async () => {
    try {
      const response = await api.get(`/payments/invoice/${id}`);
      setPayments(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    dispatch(getInvoiceById(id));
    loadPayments();
  }, [dispatch, id]);

  if (loading) {
    return <Typography>Chargement...</Typography>;
  }

  if (!invoiceDetails) {
    return <Typography>Facture introuvable</Typography>;
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "paid":
        return "success";
      case "overdue":
        return "error";
      case "sent":
        return "warning";
      case "partially_paid":
        return "info";
      case "draft":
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
        return "Envoyée";
      case "partially_paid":
        return "Partiellement payée";
      case "paid":
        return "Payée";
      case "overdue":
        return "En retard";
      default:
        return status;
    }
  };

  const getPaymentColor = (status) => {
    switch (status) {
      case "paid":
        return "success";
      case "partial":
        return "warning";
      default:
        return "default";
    }
  };

  const getPaymentLabel = (status) => {
    switch (status) {
      case "paid":
        return "Soldé";
      case "partial":
        return "Partiel";
      default:
        return "À payer";
    }
  };

  const total = invoiceDetails.totalAmount || 0;
  const paid = invoiceDetails.paidAmount || 0;
  const remaining = invoiceDetails.remainingAmount ?? Math.max(total - paid, 0);
  const progress = total > 0 ? Math.min((paid / total) * 100, 100) : 0;

  const handlePaymentSubmit = async (event) => {
    event.preventDefault();
    setPaymentLoading(true);

    try {
      await api.post(`/payments/${id}`, {
        amount: Number(paymentForm.amount),
        paymentMethod: paymentForm.paymentMethod,
        reference: paymentForm.reference,
        notes: paymentForm.notes,
      });

      setPaymentForm({ amount: "", paymentMethod: "cash", reference: "", notes: "" });
      await dispatch(getInvoiceById(id));
      await loadPayments();
    } catch (error) {
      alert(error?.response?.data?.message || "Erreur lors de l’enregistrement du paiement");
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleSendInvoiceEmail = async () => {
    setEmailLoading(true);
    setFeedbackMessage("");
    setEmailStatus("sending");

    try {
      const response = await api.post("/invoices/send", {
        invoices: [invoiceDetails._id],
      });
      setEmailStatus("sent");
      setFeedbackMessage(response.data?.message || "Facture envoyée par email");
    } catch (error) {
      setEmailStatus("failed");
      setFeedbackMessage(error?.response?.data?.message || "Erreur lors de l’envoi de la facture");
    } finally {
      setEmailLoading(false);
    }
  };

  const handleReminder = async () => {
    setReminderLoading(true);
    setFeedbackMessage("");

    try {
      const response = await api.post(`/invoices/${id}/remind`);
      await dispatch(getInvoiceById(id));
      setFeedbackMessage(response.data?.message || "Rappel envoyé");
    } catch (error) {
      setFeedbackMessage(error?.response?.data?.message || "Erreur lors de l’envoi du rappel");
    } finally {
      setReminderLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Paper sx={{ p: 4 }}>
        <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2}>
          <Box>
            <Typography variant="h4" fontWeight="bold">
              {invoiceDetails.invoiceNumber}
            </Typography>
            <Typography variant="body1" color="text.secondary" mt={1}>
              {invoiceDetails.client?.companyName || "Client non défini"}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            <Chip label={getStatusLabel(invoiceDetails.status)} color={getStatusColor(invoiceDetails.status)} />
            <Chip label={getPaymentLabel(invoiceDetails.paymentStatus)} color={getPaymentColor(invoiceDetails.paymentStatus)} variant="outlined" />
          </Stack>
        </Stack>

        <Divider sx={{ my: 3 }} />

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: 2, height: "100%" }}>
              <Typography variant="subtitle2" color="text.secondary">
                Informations principales
              </Typography>
              <Typography mt={1}><strong>Date émission :</strong> {new Date(invoiceDetails.issueDate).toLocaleDateString()}</Typography>
              <Typography><strong>Échéance :</strong> {invoiceDetails.dueDate ? new Date(invoiceDetails.dueDate).toLocaleDateString() : "-"}</Typography>
              <Typography><strong>Devise :</strong> {invoiceDetails.currency}</Typography>
              <Typography><strong>Rappels envoyés :</strong> {invoiceDetails.reminderCount || 0}</Typography>
              <Typography><strong>Dernier rappel :</strong> {invoiceDetails.lastReminderAt ? new Date(invoiceDetails.lastReminderAt).toLocaleString("fr-FR") : "Aucun"}</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: 2, height: "100%" }}>
              <Typography variant="subtitle2" color="text.secondary">
                Paiement
              </Typography>
              <Typography mt={1}><strong>Montant payé :</strong> {paid} {invoiceDetails.currency}</Typography>
              <Typography><strong>Solde restant :</strong> {remaining} {invoiceDetails.currency}</Typography>
              <Typography><strong>Statut paiement :</strong> {getPaymentLabel(invoiceDetails.paymentStatus)}</Typography>
              <LinearProgress variant="determinate" value={progress} sx={{ mt: 2 }} color={invoiceDetails.paymentStatus === "paid" ? "success" : invoiceDetails.paymentStatus === "partial" ? "warning" : "primary"} />
            </Paper>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        {feedbackMessage && (
          <Typography
            variant="body2"
            sx={{ mb: 2, color: emailStatus === "failed" ? "error.main" : "success.main" }}
          >
            {feedbackMessage}
          </Typography>
        )}

        <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} mb={3} flexWrap="wrap">
          {invoiceDetails.status === "draft" && (
            <Button
              variant="contained"
              color="warning"
              onClick={async () => {
                await dispatch(updateInvoiceStatus({ id: invoiceDetails._id, status: "sent" }));
                dispatch(getInvoiceById(id));
              }}
            >
              Envoyer la facture
            </Button>
          )}

          {(invoiceDetails.status === "sent" || invoiceDetails.status === "partially_paid") && (
            <Button
              variant="contained"
              color="error"
              onClick={async () => {
                await dispatch(updateInvoiceStatus({ id: invoiceDetails._id, status: "overdue" }));
                dispatch(getInvoiceById(id));
              }}
            >
              Marquer en retard
            </Button>
          )}

          {(invoiceDetails.status === "sent" || invoiceDetails.status === "partially_paid" || invoiceDetails.status === "overdue") && (
            <Button
              variant="contained"
              color="success"
              onClick={async () => {
                await dispatch(updateInvoiceStatus({ id: invoiceDetails._id, status: "paid" }));
                dispatch(getInvoiceById(id));
              }}
            >
              Marquer comme payée
            </Button>
          )}

          <Button
            variant="outlined"
            color="secondary"
            onClick={() => window.open(`http://localhost:5000/api/invoices/pdf/${invoiceDetails._id}`, "_blank")}
          >
            Télécharger PDF
          </Button>

          <Button variant="outlined" color="primary" onClick={handleSendInvoiceEmail} disabled={emailLoading}>
            {emailLoading ? "Envoi..." : "Envoyer la facture"}
          </Button>

          <Button variant="outlined" color="warning" onClick={handleReminder} disabled={reminderLoading}>
            {reminderLoading ? "Envoi..." : "Envoyer un rappel"}
          </Button>
        </Stack>

        <Divider sx={{ my: 3 }} />

        <Typography variant="h6" gutterBottom>
          Produits / Prestations
        </Typography>

        <TableContainer component={Paper} variant="outlined">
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
              {invoiceDetails.items?.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>{item.description}</TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell>{item.price} {invoiceDetails.currency}</TableCell>
                  <TableCell>{item.taxRate}%</TableCell>
                  <TableCell>{item.quantity * item.price} {invoiceDetails.currency}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Divider sx={{ my: 3 }} />

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>
              Conditions de paiement
            </Typography>
            <Typography color="text.secondary">
              {invoiceDetails.paymentTerms || "Aucune condition renseignée"}
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Résumé
              </Typography>
              <Typography>Sous-total : {invoiceDetails.subtotal} {invoiceDetails.currency}</Typography>
              <Typography>TVA : {invoiceDetails.taxAmount} {invoiceDetails.currency}</Typography>
              <Typography variant="h5" fontWeight="bold" mt={1}>
                Total : {invoiceDetails.totalAmount} {invoiceDetails.currency}
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>
              Historique des paiements
            </Typography>
            {payments.length ? (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Montant</TableCell>
                      <TableCell>Moyen</TableCell>
                      <TableCell>Référence</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {payments.map((payment) => (
                      <TableRow key={payment._id}>
                        <TableCell>{new Date(payment.paymentDate).toLocaleDateString()}</TableCell>
                        <TableCell>{payment.amount} {invoiceDetails.currency}</TableCell>
                        <TableCell>{payment.paymentMethod}</TableCell>
                        <TableCell>{payment.reference || "-"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Typography color="text.secondary">Aucun paiement enregistré.</Typography>
            )}
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>
              Enregistrer un paiement
            </Typography>
            <Box component="form" onSubmit={handlePaymentSubmit} sx={{ display: "grid", gap: 2 }}>
              <TextField
                label="Montant"
                type="number"
                value={paymentForm.amount}
                onChange={(event) => setPaymentForm({ ...paymentForm, amount: event.target.value })}
                required
              />
              <FormControl fullWidth>
                <InputLabel id="payment-method-label">Moyen de paiement</InputLabel>
                <Select
                  labelId="payment-method-label"
                  value={paymentForm.paymentMethod}
                  label="Moyen de paiement"
                  onChange={(event) => setPaymentForm({ ...paymentForm, paymentMethod: event.target.value })}
                >
                  <MenuItem value="cash">Espèces</MenuItem>
                  <MenuItem value="bank">Banque</MenuItem>
                  <MenuItem value="card">Carte</MenuItem>
                  <MenuItem value="check">Chèque</MenuItem>
                  <MenuItem value="transfer">Virement</MenuItem>
                </Select>
              </FormControl>
              <TextField
                label="Référence"
                value={paymentForm.reference}
                onChange={(event) => setPaymentForm({ ...paymentForm, reference: event.target.value })}
              />
              <TextField
                label="Notes"
                multiline
                minRows={3}
                value={paymentForm.notes}
                onChange={(event) => setPaymentForm({ ...paymentForm, notes: event.target.value })}
              />
              <Button type="submit" variant="contained" disabled={paymentLoading}>
                {paymentLoading ? "Enregistrement..." : "Enregistrer le paiement"}
              </Button>
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        <Typography variant="h6" gutterBottom>
          Notes
        </Typography>
        <Typography color="text.secondary">
          {invoiceDetails.notes || "Aucune note"}
        </Typography>
      </Paper>
    </Box>
  );
};

export default InvoiceDetails;