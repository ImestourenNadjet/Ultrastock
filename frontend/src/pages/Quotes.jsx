import { useState } from "react";
import { useDispatch } from "react-redux";
import { getQuotes } from "../features/quotes/quoteSlice";
import {
  Box,
  Button,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  Card,
  CardContent,
  Stack,
  Chip,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";

import QuoteForm from "../features/quotes/QuoteForm";
import QuoteList from "../features/quotes/QuoteList";
import QuoteStats from "../features/quotes/QuoteStats";

const Quotes = () => {
  const [open, setOpen] = useState(false);
  const dispatch = useDispatch();
  const handleSuccess = () => {
    setOpen(false);
    dispatch(getQuotes());
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Card
        sx={{
          mb: 3,
          borderRadius: 4,
          background: "linear-gradient(135deg, #111827 0%, #2563eb 42%, #60a5fa 100%)",
          color: "#fff",
          boxShadow: "0 24px 60px rgba(37, 99, 235, 0.28)",
          border: "1px solid rgba(255,255,255,0.12)",
          position: "relative",
          overflow: "hidden",
          "&::after": {
            content: '""',
            position: "absolute",
            inset: 0,
            background: "radial-gradient(circle at top right, rgba(255,255,255,0.14), transparent 28%)",
          },
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, md: 3.25 }, position: "relative", zIndex: 1 }}>
          <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", md: "center" }} spacing={2}>
            <Box>
              <Typography variant="overline" sx={{ opacity: 0.85, letterSpacing: 1.6 }}>
                Gestion des offres
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                Devis
              </Typography>
            </Box>

            <Stack direction="row" spacing={1} alignItems="center">
              <Chip label="Pipeline commercial" color="secondary" sx={{ bgcolor: "rgba(255,255,255,0.12)", color: "#fff" }} />
              <Button
                variant="contained"
                color="secondary"
                startIcon={<AddIcon />}
                onClick={() => setOpen(true)}
                sx={{ borderRadius: 2, textTransform: "none", px: 2.5 }}
              >
                Nouveau devis
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <QuoteStats />
      <Box sx={{ mt: 3 }}>
        <QuoteList />
      </Box>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="lg" fullWidth>
        <DialogTitle>Nouveau devis</DialogTitle>

        <DialogContent>
          <QuoteForm onSuccess={handleSuccess} />
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default Quotes;

