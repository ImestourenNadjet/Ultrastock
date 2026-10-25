import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import api from "../api/axios";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { getInvoiceStats, getInvoices } from "../features/invoices/invoiceSlice";
import InvoiceList from "../features/invoices/InvoiceList";
import InvoiceStats from "../features/invoices/InvoiceStats";

const statusMeta = {
  draft: { label: "Brouillon", color: "default" },
  sent: { label: "Envoyée", color: "warning" },
  partially_paid: { label: "Partiellement payée", color: "info" },
  paid: { label: "Payée", color: "success" },
  overdue: { label: "En retard", color: "error" },
  cancelled: { label: "Annulée", color: "default" },
};

const Invoices = () => {
  const dispatch = useDispatch();
  const { invoices, loading, stats, statsLoading } = useSelector((state) => state.invoices);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("list");
  const [emailPreparing, setEmailPreparing] = useState(false);

  useEffect(() => {
    dispatch(getInvoices());
    dispatch(getInvoiceStats());
  }, [dispatch]);

  const filteredInvoices = useMemo(() => {
    const keyword = search.toLowerCase();

    return invoices.filter((invoice) => {
      const matchesSearch =
        invoice.invoiceNumber?.toLowerCase().includes(keyword) ||
        invoice.client?.companyName?.toLowerCase().includes(keyword);
      const matchesStatus = statusFilter === "all" || invoice.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [invoices, search, statusFilter]);

  const overdueCount = useMemo(
    () => filteredInvoices.filter((invoice) => invoice.status === "overdue" || (invoice.dueDate && new Date(invoice.dueDate) < new Date() && invoice.status !== "paid" && invoice.status !== "cancelled")).length,
    [filteredInvoices]
  );

  const cashFlowData = useMemo(() => {
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
      return {
        month: date.toLocaleString("fr-FR", { month: "short" }),
        invoices: 0,
        payments: 0,
      };
    });

    invoices.forEach((invoice) => {
      const invoiceDate = new Date(invoice.issueDate);
      const monthIndex = months.findIndex((item) => item.month === invoiceDate.toLocaleString("fr-FR", { month: "short" }));
      if (monthIndex >= 0) {
        months[monthIndex].invoices += Number(invoice.totalAmount || 0);
        months[monthIndex].payments += Number(invoice.paidAmount || 0);
      }
    });

    return months;
  }, [invoices]);

  const activityFeed = useMemo(() => {
    return [...invoices]
      .sort((a, b) => new Date(b.createdAt || b.issueDate) - new Date(a.createdAt || a.issueDate))
      .slice(0, 6)
      .map((invoice) => ({
        id: invoice._id,
        title: `Facture ${invoice.invoiceNumber}`,
        subtitle: `${invoice.client?.companyName || "Client"} • ${invoice.status}`,
        date: invoice.createdAt || invoice.issueDate,
      }));
  }, [invoices]);

  const priorityInvoices = useMemo(() => {
    return [...invoices]
      .filter((invoice) => invoice.status === "overdue" || invoice.paymentStatus === "partial" || invoice.status === "sent")
      .sort((a, b) => {
        const priorityOrder = { overdue: 0, sent: 1, partial: 2 };
        const dateA = new Date(a.dueDate || a.issueDate || a.createdAt).getTime();
        const dateB = new Date(b.dueDate || b.issueDate || b.createdAt).getTime();

        return (priorityOrder[a.status] ?? 99) - (priorityOrder[b.status] ?? 99) || dateA - dateB;
      })
      .slice(0, 4);
  }, [invoices]);

  const handleExportCsv = () => {
    const rows = filteredInvoices.map((invoice) => ({
      Numero: invoice.invoiceNumber,
      Client: invoice.client?.companyName || "",
      Statut: invoice.status,
      Montant: invoice.totalAmount,
      Devise: invoice.currency,
      Echeance: invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString("fr-FR") : "",
    }));

    const csv = [
      ["Numero", "Client", "Statut", "Montant", "Devise", "Echeance"].join(","),
      ...rows.map((row) => [row.Numero, row.Client, row.Statut, row.Montant, row.Devise, row.Echeance].join(",")),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "factures.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrepareEmail = async () => {
    setEmailPreparing(true);
    try {
      const response = await api.post("/invoices/email-preview", {
        invoices: filteredInvoices.slice(0, 5).map((invoice) => invoice._id),
      });

      const preview = response.data.preview || [];
      const readyCount = preview.filter((item) => item.status === "ready").length;
      const missingCount = preview.filter((item) => item.status === "missing-email").length;

      if (response.data.smtpConfigured === false) {
        alert("Prévisualisation prête, mais l’email n’est pas encore configuré. Ajoutez SMTP_HOST, SMTP_USER, SMTP_PASS et SMTP_FROM dans le fichier .env du backend.");
      } else if (missingCount > 0) {
        alert(`${readyCount} facture(s) prête(s) pour l’envoi, mais ${missingCount} facture(s) n’ont pas d’email client renseigné.`);
      } else {
        alert(`Préparation du mail de facture prête pour l’envoi (${readyCount} facture(s)).`);
      }
    } catch (error) {
      alert(error?.response?.data?.message || "Erreur lors de la préparation du mail");
    } finally {
      setEmailPreparing(false);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Card
        sx={{
          mb: 3,
          borderRadius: 4,
          background: "linear-gradient(135deg, #111827 0%, #10b981 100%)",
          color: "#fff",
          boxShadow: "0 20px 50px rgba(16, 185, 129, 0.22)",
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, md: 3.25 } }}>
          <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", md: "center" }} spacing={2}>
            <Box>
              <Typography variant="overline" sx={{ opacity: 0.8, letterSpacing: 1.6 }}>
                Encaissement
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                Factures
              </Typography>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      <Typography variant="body1" color="text.secondary" mb={3}>
        Suivi commercial, encaissement et statut des factures en un seul endroit.
      </Typography>

      <Paper variant="outlined" sx={{ p: 2.5, mb: 3, borderRadius: 3, background: "linear-gradient(135deg, #fff7ed 0%, #fff 100%)" }}>
        <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", md: "center" }} spacing={2}>
          <Box>
            <Typography variant="overline" color="warning.main" sx={{ letterSpacing: 1.4, fontWeight: 700 }}>
              File d’attente de collecte
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {priorityInvoices.length} dossier(s) à surveiller
            </Typography>
          </Box>
          <Chip label={overdueCount > 0 ? `${overdueCount} en retard` : "Tout est propre"} color={overdueCount > 0 ? "error" : "success"} />
        </Stack>

        <Stack direction={{ xs: "column", md: "row" }} spacing={2} mt={2} flexWrap="wrap">
          {priorityInvoices.length ? priorityInvoices.map((invoice) => (
            <Card key={invoice._id} variant="outlined" sx={{ minWidth: 220, flex: 1}}>
              <CardContent sx={{ p: 1.75 }}>
                <Stack spacing={1}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="subtitle2" fontWeight={700}>{invoice.invoiceNumber}</Typography>
                    <Chip label={invoice.status === "overdue" ? "En retard" : invoice.paymentStatus === "partial" ? "Partiel" : "Envoyée"} color={invoice.status === "overdue" ? "error" : "warning"} size="small" />
                  </Stack>
                  <Typography variant="body2" color="text.secondary">{invoice.client?.companyName || "Client"}</Typography>
                  <Typography variant="body2" fontWeight={600}>{invoice.totalAmount} {invoice.currency}</Typography>
                  <Stack direction="row" spacing={1}>
                    <Button component={Link} to={`/invoices/${invoice._id}`} size="small" variant="outlined">Voir</Button>
                    {(invoice.status === "overdue" || invoice.paymentStatus === "partial" || invoice.status === "sent") && (
                      <Button
                        size="small"
                        variant="contained"
                        color="warning"
                        onClick={async () => {
                          try {
                            await api.post(`/invoices/${invoice._id}/remind`);
                            alert("Rappel envoyé");
                          } catch (error) {
                            alert(error?.response?.data?.message || "Erreur lors du rappel");
                          }
                        }}
                      >
                        Relance
                      </Button>
                    )}
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          )) : (
            <Typography variant="body2" color="text.secondary">Aucune facture à relancer pour le moment.</Typography>
          )}
        </Stack>
      </Paper>

      <InvoiceStats stats={stats} loading={statsLoading} />

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} lg={8}>
          <Paper variant="outlined" sx={{ p: 2, height: 280 }}>
            <Typography variant="h6" fontWeight={700} mb={2}>Trésorerie</Typography>
            <ResponsiveContainer width="100%" height="85%">
              <LineChart data={cashFlowData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="invoices" stroke="#1976d2" strokeWidth={2} />
                <Line type="monotone" dataKey="payments" stroke="#2e7d32" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid item xs={12} lg={4}>
          <Paper variant="outlined" sx={{ p: 2, height: 280 }}>
            <Typography variant="h6" fontWeight={700} mb={2}>Activité récente</Typography>
            <Stack spacing={1.5}>
              {activityFeed.map((item) => (
                <Box key={item.id} sx={{ borderLeft: "3px solid #1976d2", pl: 1.5 }}>
                  <Typography fontWeight={600}>{item.title}</Typography>
                  <Typography variant="body2" color="text.secondary">{item.subtitle}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(item.date).toLocaleDateString("fr-FR")}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Paper>
        </Grid>
      </Grid>

      {overdueCount > 0 && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {overdueCount} facture{overdueCount > 1 ? "s" : ""} nécessitent une action immédiate.
        </Alert>
      )}

      <Stack direction={{ xs: "column", md: "row" }} spacing={2} mb={3}>
        <TextField
          fullWidth
          label="Rechercher une facture ou un client"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
          <Button variant="outlined" onClick={handleExportCsv}>Exporter CSV</Button>
          <Button variant="contained" onClick={handlePrepareEmail} disabled={emailPreparing}>
            {emailPreparing ? "Préparation..." : "Préparer email"}
          </Button>
        </Stack>
        <FormControl sx={{ minWidth: 220 }}>
          <InputLabel id="invoice-status-filter">Filtrer par statut</InputLabel>
          <Select
            labelId="invoice-status-filter"
            value={statusFilter}
            label="Filtrer par statut"
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <MenuItem value="all">Tous les statuts</MenuItem>
            <MenuItem value="draft">Brouillon</MenuItem>
            <MenuItem value="sent">Envoyée</MenuItem>
            <MenuItem value="partially_paid">Partiellement payée</MenuItem>
            <MenuItem value="paid">Payée</MenuItem>
            <MenuItem value="overdue">En retard</MenuItem>
            <MenuItem value="cancelled">Annulée</MenuItem>
          </Select>
        </FormControl>
      </Stack>

      <Tabs value={viewMode} onChange={(_, value) => setViewMode(value)} sx={{ mb: 3 }}>
        <Tab value="list" label="Liste" />
        <Tab value="kanban" label="Kanban" />
      </Tabs>

      {viewMode === "list" ? (
        <InvoiceList invoices={filteredInvoices} loading={loading} />
      ) : (
        <Grid container spacing={2}>
          {Object.entries(statusMeta).map(([statusKey, meta]) => {
            const columnInvoices = filteredInvoices.filter((invoice) => invoice.status === statusKey);

            return (
              <Grid item xs={12} md={4} lg={2.4} key={statusKey}>
                <Paper variant="outlined" sx={{ p: 1.5, height: "100%", backgroundColor: "#fafafa" }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography fontWeight={700}>{meta.label}</Typography>
                    <Chip label={columnInvoices.length} size="small" color={meta.color} />
                  </Stack>
                  <Stack spacing={1.5}>
                    {columnInvoices.length === 0 ? (
                      <Typography variant="body2" color="text.secondary">Aucune facture</Typography>
                    ) : (
                      columnInvoices.map((invoice) => {
                        const isOverdue = invoice.status === "overdue" || (invoice.dueDate && new Date(invoice.dueDate) < new Date() && invoice.status !== "paid" && invoice.status !== "cancelled");
                        return (
                          <Card key={invoice._id} variant="outlined">
                            <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                              <Stack spacing={1}>
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                  <Typography fontWeight={700}>{invoice.invoiceNumber}</Typography>
                                  {isOverdue && <Chip label="Échéance" color="error" size="small" />}
                                </Stack>
                                <Typography variant="body2" color="text.secondary">{invoice.client?.companyName || "Client"}</Typography>
                                <Typography variant="body2">{invoice.totalAmount} {invoice.currency}</Typography>
                                <Typography variant="caption" color="text.secondary">
                                  Échéance : {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : "-"}
                                </Typography>
                                <Stack direction="row" spacing={1} flexWrap="wrap">
                                  <Chip label={meta.label} color={meta.color} size="small" />
                                  {invoice.paymentStatus === "partial" && <Chip label="Partiel" color="warning" size="small" variant="outlined" />}
                                </Stack>
                                <Button component={Link} to={`/invoices/${invoice._id}`} size="small" variant="outlined">
                                  Ouvrir
                                </Button>
                              </Stack>
                            </CardContent>
                          </Card>
                        );
                      })
                    )}
                  </Stack>
                </Paper>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Box>
  );
};

export default Invoices;

