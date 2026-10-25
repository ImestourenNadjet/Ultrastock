import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getClientStats } from "../features/clients/clientSlice";
import { logout } from "../features/auth/authSlice";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  Chip,
  Divider,
  Grid,
  List,
  ListItem,
  ListItemText,
  LinearProgress,
  Alert,
} from "@mui/material";
import {
  TrendingUp,
  People,
  Description,
  CurrencyExchange,
  CheckCircle,
  ArrowForward,
  AttachMoney,
  WarningAmber,
} from "@mui/icons-material";
import { getQuoteStats } from "../features/quotes/quoteSlice";
import { getClients } from "../features/clients/clientSlice";
import { getInvoiceStats } from "../features/invoices/invoiceSlice";

export default function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { stats: clientStats, clients } = useSelector((state) => state.clients);
  const { stats: quoteStats } = useSelector((state) => state.quotes);
  const { stats: invoiceStats } = useSelector((state) => state.invoices);

  useEffect(() => {
    dispatch(getClientStats());
    dispatch(getClients());
    dispatch(getQuoteStats());
    dispatch(getInvoiceStats());
  }, [dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    document.cookie = "token=; Max-Age=0";
    navigate("/login");
  };

  const formatCurrency = (value) =>
    new Intl.NumberFormat("fr-DZ", {
      style: "currency",
      currency: "DZD",
      maximumFractionDigits: 0,
    }).format(value || 0);

  const statCards = [
    {
      title: "Clients",
      value: clientStats?.totalClients || clients.length || 0,
      subtitle: "+12% ce mois",
      icon: <People sx={{ color: "#2563eb" }} />,
      color: "#dbeafe",
    },
    {
      title: "Devis total",
      value: quoteStats?.totalQuotes || 0,
      subtitle: `${quoteStats?.sentQuotes || 0} envoyés / ${quoteStats?.viewedQuotes || 0} vus`,
      icon: <Description sx={{ color: "#7c3aed" }} />,
      color: "#ede9fe",
    },
    {
      title: "CA engagé",
      value: formatCurrency(quoteStats?.totalRevenue || 0),
      subtitle: `${quoteStats?.acceptedQuotes || 0} acceptés / ${quoteStats?.expiredQuotes || 0} expirés`,
      icon: <CurrencyExchange sx={{ color: "#059669" }} />,
      color: "#dcfce7",
    },
    {
      title: "Factures",
      value: invoiceStats?.totalInvoices || 0,
      subtitle: `${invoiceStats?.paidInvoices || 0} payées / ${invoiceStats?.overdueInvoices || 0} retard`,
      icon: <CheckCircle sx={{ color: "#f59e0b" }} />,
      color: "#fef3c7",
    },
    {
      title: "À recouvrer",
      value: formatCurrency(invoiceStats?.outstandingAmount || 0),
      subtitle: `${formatCurrency(invoiceStats?.overdueAmount || 0)} en retard`,
      icon: <WarningAmber sx={{ color: "#ef4444" }} />,
      color: "#fee2e2",
    },
    {
      title: "Acceptés",
      value: quoteStats?.acceptedQuotes || 0,
      subtitle: "Taux de conversion",
      icon: <AttachMoney sx={{ color: "#10b981" }} />,
      color: "#d1fae5",
    },
  ];

  const quickActivities = [
    { label: "Devis à relancer", value: `${quoteStats?.sentQuotes || 0} dossiers` },
    { label: "Factures en retard", value: `${invoiceStats?.overdueInvoices || 0} dossiers` },
    { label: "CA encaissé", value: formatCurrency(invoiceStats?.totalRevenue || 0) },
  ];

  const conversionRate = quoteStats?.totalQuotes
    ? Math.min((quoteStats.acceptedQuotes / quoteStats.totalQuotes) * 100, 100)
    : 0;

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700, letterSpacing: 1.5 }}>
            Aperçu général
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Bonjour, {user?.name || user?.email?.split("@")[0] || "Utilisateur"}
          </Typography>
        </Box>

        <Button
          variant="contained"
          color="error"
          onClick={handleLogout}
          sx={{ borderRadius: 2, textTransform: "none", px: 2.5 }}
        >
          Se déconnecter
        </Button>
      </Stack>

      <Card
        sx={{
          mb: 3,
          borderRadius: 4,
          background: "linear-gradient(135deg, #0f172a 0%, #1d4ed8 38%, #60a5fa 100%)",
          color: "#fff",
          boxShadow: "0 26px 60px rgba(37, 99, 235, 0.28)",
          border: "1px solid rgba(255,255,255,0.12)",
          position: "relative",
          overflow: "hidden",
          "&::after": {
            content: '""',
            position: "absolute",
            inset: 0,
            background: "radial-gradient(circle at top right, rgba(255,255,255,0.16), transparent 30%)",
          },
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, md: 3.5 }, position: "relative", zIndex: 1 }}>
          <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", md: "center" }} spacing={2}>
            <Box>
              <Typography variant="overline" sx={{ opacity: 0.8, letterSpacing: 1.8 }}>
                Pilotage commercial
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 700, mt: 0.5 }}>
                Suivi des devis, factures et encaissements
              </Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, bgcolor: "rgba(255,255,255,0.12)", px: 2, py: 1.25, borderRadius: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {Math.round(conversionRate)}%
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                conversion
              </Typography>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {invoiceStats?.overdueInvoices > 0 && (
        <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>
          {invoiceStats.overdueInvoices} facture(s) sont en retard et nécessitent une relance commerciale.
        </Alert>
      )}

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {statCards.map((card) => (
          <Grid item xs={12} sm={6} md={3} key={card.title}>
            <Card
              sx={{
                height: "100%",
                borderRadius: 3,
                border: "1px solid rgba(148,163,184,0.15)",
                boxShadow: "0 18px 40px rgba(15, 23, 42, 0.06)",
                background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
              }}
            >
              <CardContent sx={{ p: 2.5 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                  <Box sx={{ p: 1.2, borderRadius: 2, background: card.color }}>{card.icon}</Box>
                  <TrendingUp color="success" sx={{ fontSize: 18 }} />
                </Stack>

                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.8 }}>
                  {card.title}
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {card.value}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.8, display: "block" }}>
                  {card.subtitle}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={7}>
          <Card sx={{ borderRadius: 3, p: 0.5, boxShadow: "0 18px 40px rgba(15, 23, 42, 0.06)", border: "1px solid rgba(148,163,184,0.12)" }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Performance de vente
                </Typography>
                <Chip label="Ce mois" color="primary" size="small" variant="outlined" />
              </Stack>

              <Box sx={{ display: "flex", alignItems: "end", gap: 1.5, height: 180, mt: 3 }}>
                {[32, 48, 40, 78, 58, 88, 96].map((height, index) => (
                  <Box key={index} sx={{ flex: 1, display: "flex", justifyContent: "center" }}>
                    <Box
                      sx={{
                        width: "100%",
                        maxWidth: 38,
                        height: `${height}%`,
                        borderRadius: "12px 12px 0 0",
                        background:
                          index === 6
                            ? "linear-gradient(180deg, #2563eb 0%, #60a5fa 100%)"
                            : "linear-gradient(180deg, #bfdbfe 0%, #93c5fd 100%)",
                      }}
                    />
                  </Box>
                ))}
              </Box>

              <Stack direction="row" justifyContent="space-between" sx={{ mt: 2 }}>
                {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day) => (
                  <Typography key={day} variant="caption" color="text.secondary">
                    {day}
                  </Typography>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={5}>
          <Card sx={{ borderRadius: 3, boxShadow: "0 18px 40px rgba(15, 23, 42, 0.06)" }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Activités rapides
                </Typography>
                <ArrowForward color="primary" />
              </Stack>

              <List disablePadding>
                {quickActivities.map((item) => (
                  <ListItem key={item.label} disablePadding sx={{ py: 1.2 }}>
                    <ListItemText
                      primary={item.label}
                      secondary={item.value}
                      primaryTypographyProps={{ fontWeight: 600 }}
                    />
                  </ListItem>
                ))}
              </List>

              <Divider sx={{ my: 2 }} />

              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Conversion de devis
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={conversionRate}
                  sx={{ height: 10, borderRadius: 999 }}
                />
                <Typography variant="caption" sx={{ mt: 1, display: "block", color: "text.secondary" }}>
                  {quoteStats?.totalQuotes
                    ? `${Math.round(conversionRate)}% de devis convertis en affaires`
                    : "Aucun devis pour le moment"}
                </Typography>
              </Box>

              <Box sx={{ mt: 3 }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Suivi des encaissements
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {formatCurrency(invoiceStats?.outstandingAmount || 0)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {invoiceStats?.overdueInvoices || 0} facture(s) en retard
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
  