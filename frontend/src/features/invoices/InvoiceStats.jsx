import {
  Box,
  Card,
  CardContent,
  Grid,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import PaymentsIcon from "@mui/icons-material/Payments";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

const formatCurrency = (value, currency = "DZD") =>
  new Intl.NumberFormat("fr-DZ", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value || 0);

const InvoiceStats = ({ stats, loading }) => {
  const cards = [
    {
      title: "Factures totales",
      value: stats?.totalInvoices ?? 0,
      icon: <ReceiptLongIcon color="primary" fontSize="large" />,
      description: "Vue globale du portefeuille",
    },
    {
      title: "Montant en attente",
      value: formatCurrency(stats?.outstandingAmount ?? 0),
      icon: <PaymentsIcon color="warning" fontSize="large" />,
      description: "Montant restant à encaisser",
    },
    {
      title: "CA payé",
      value: formatCurrency(stats?.totalRevenue ?? 0),
      icon: <TrendingUpIcon color="success" fontSize="large" />,
      description: "Montant réellement encaissé",
    },
    {
      title: "En retard",
      value: stats?.overdueInvoices ?? 0,
      icon: <WarningAmberIcon color="error" fontSize="large" />,
      description: "Factures échues",
    },
  ];

  if (loading) {
    return (
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {cards.map((card) => (
          <Grid item xs={12} sm={6} md={3} key={card.title}>
            <Card variant="outlined">
              <CardContent>
                <Skeleton variant="rectangular" height={40} sx={{ mb: 1 }} />
                <Skeleton variant="text" width="60%" />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    );
  }

  return (
    <Grid container spacing={2} sx={{ mb: 3 }}>
      {cards.map((card) => (
        <Grid item xs={12} sm={6} md={3} key={card.title}>
          <Card variant="outlined" sx={{ height: "100%" }}>
            <CardContent>
              <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
                {card.icon}
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    {card.title}
                  </Typography>
                  <Typography variant="h6" fontWeight="bold">
                    {card.value}
                  </Typography>
                </Box>
              </Stack>
              <Typography variant="caption" color="text.secondary">
                {card.description}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export default InvoiceStats;