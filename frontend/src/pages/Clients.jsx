import { Box, Card, CardContent, Stack, Typography } from "@mui/material";
import ClientList from "../features/clients/ClientList";
import AddClientForm from "../features/clients/AddClientForm";

const Clients = () => {
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Card
        sx={{
          mb: 3,
          borderRadius: 4,
          background: "linear-gradient(135deg, #0f172a 0%, #1d4ed8 100%)",
          color: "#fff",
          boxShadow: "0 20px 50px rgba(37, 99, 235, 0.25)",
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, md: 3.25 } }}>
          <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", md: "center" }} spacing={2}>
            <Box>
              <Typography variant="overline" sx={{ opacity: 0.8, letterSpacing: 1.6 }}>
                Gestion commerciale
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                Clients
              </Typography>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      <AddClientForm />
      <Box sx={{ mt: 3 }}>
        <ClientList />
      </Box>
    </Box>
  );
};

export default Clients;