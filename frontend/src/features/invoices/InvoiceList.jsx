import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  CircularProgress,
  Typography,
  Box,
  LinearProgress,
  Stack,
} from "@mui/material";

const getStatusColor = (status) => {
  switch (status) {
    case "paid":
      return "success";
    case "sent":
      return "warning";
    case "overdue":
      return "error";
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

const formatCurrency = (value, currency = "DZD") =>
  new Intl.NumberFormat("fr-DZ", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value || 0);

const InvoiceList = ({ invoices, loading }) => {
  const [sendingReminderId, setSendingReminderId] = useState(null);

  const handleReminder = async (invoiceId) => {
    setSendingReminderId(invoiceId);
    try {
      const response = await api.post(`/invoices/${invoiceId}/remind`);
      alert(response.data?.message || "Rappel envoyé");
    } catch (error) {
      alert(error?.response?.data?.message || "Erreur lors de l’envoi du rappel");
    } finally {
      setSendingReminderId(null);
    }
  };

  if (loading) {
    return (
      <Box sx={{ textAlign: "center", mt: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!invoices.length) {
    return (
      <Typography color="text.secondary">
        Aucune facture trouvée pour cette recherche.
      </Typography>
    );
  }

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Facture</TableCell>
            <TableCell>Client</TableCell>
            <TableCell>Date</TableCell>
            <TableCell>Montant</TableCell>
            <TableCell>Statuts</TableCell>
            <TableCell align="center">Actions</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {invoices.map((invoice) => {
            const total = invoice.totalAmount || 0;
            const paid = invoice.paidAmount || 0;
            const progress = total > 0 ? Math.min((paid / total) * 100, 100) : 0;

            return (
              <TableRow key={invoice._id} hover>
                <TableCell>
                  <Box>
                    <Typography fontWeight={600}>{invoice.invoiceNumber}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Échéance : {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : "-"}
                    </Typography>
                  </Box>
                </TableCell>

                <TableCell>{invoice.client?.companyName || "Client non défini"}</TableCell>

                <TableCell>
                  {new Date(invoice.issueDate).toLocaleDateString()}
                </TableCell>

                <TableCell>
                  <Stack spacing={0.8}>
                    <Typography fontWeight={600}>
                      {formatCurrency(total, invoice.currency)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Restant : {formatCurrency(Math.max((invoice.remainingAmount ?? total), 0), invoice.currency)}
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={progress}
                      color={invoice.paymentStatus === "paid" ? "success" : invoice.paymentStatus === "partial" ? "warning" : "primary"}
                    />
                  </Stack>
                </TableCell>

                <TableCell>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    <Chip label={getStatusLabel(invoice.status)} color={getStatusColor(invoice.status)} size="small" />
                    <Chip label={getPaymentLabel(invoice.paymentStatus)} color={getPaymentColor(invoice.paymentStatus)} size="small" variant="outlined" />
                  </Stack>
                </TableCell>

                <TableCell align="center">
                  <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap">
                    <Button component={Link} to={`/invoices/${invoice._id}`} variant="outlined" size="small">
                      Voir
                    </Button>
                    {(invoice.status === "overdue" || invoice.paymentStatus === "partial" || invoice.paymentStatus === "unpaid") && (
                      <Button
                        variant="contained"
                        color="warning"
                        size="small"
                        disabled={sendingReminderId === invoice._id}
                        onClick={() => handleReminder(invoice._id)}
                      >
                        {sendingReminderId === invoice._id ? "Relance..." : "Relance"}
                      </Button>
                    )}
                  </Stack>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default InvoiceList;
