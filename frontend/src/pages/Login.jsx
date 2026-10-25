import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../features/auth/authSlice";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  TextField,
  Stack,
  Alert,
  Divider,
  Link,
  Avatar,
  InputAdornment,
  IconButton,
} from "@mui/material";
import {
  Email,
  Lock,
  Visibility,
  VisibilityOff,
  Login as LoginIcon,
  CheckCircle,
} from "@mui/icons-material";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector((s) => s.auth);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const res = await dispatch(loginUser(form));

    if (res.meta.requestStatus === "fulfilled") {
      navigate("/dashboard");
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        px: 2,
        py: 4,
        background:
          "radial-gradient(circle at top left, rgba(59,130,246,0.28), transparent 30%), linear-gradient(135deg, #eef6ff 0%, #f8fafc 100%)",
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 1180,
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1.18fr 0.82fr" },
          overflow: "hidden",
          borderRadius: 5,
          border: "1px solid rgba(148, 163, 184, 0.18)",
          boxShadow: "0 35px 100px rgba(15, 23, 42, 0.18)",
          background: "rgba(255,255,255,0.62)",
          backdropFilter: "blur(16px)",
        }}
      >
        <Box
          sx={{
            background: "linear-gradient(160deg, #0f172a 0%, #111827 100%)",
            color: "#fff",
            p: { xs: 4, md: 6 },
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <Box>
            <Box
              sx={{
                display: "inline-flex",
                px: 1.6,
                py: 0.8,
                borderRadius: 999,
                bgcolor: "rgba(96, 165, 250, 0.12)",
                border: "1px solid rgba(147, 197, 253, 0.25)",
                mb: 2,
              }}
            >
              <Typography variant="overline" sx={{ opacity: 1, letterSpacing: 2, color: "#dbeafe" }}>
                CRM DIGITAL
              </Typography>
            </Box>
            <Typography variant="h3" sx={{ mt: 1, fontWeight: 700, lineHeight: 1.08, letterSpacing: -0.04 }}>
              Gérez votre activité <br /> avec fluidité.
            </Typography>
          </Box>

          <Stack spacing={2.5} sx={{ mt: 5 }}>
            {[
              "Suivi des clients et produits",
              "Devis, factures et paiements",
              "Dashboard clair pour la prise de décision",
            ].map((item) => (
              <Stack key={item} direction="row" spacing={1.5} alignItems="center">
                <CheckCircle sx={{ color: "#38bdf8" }} />
                <Typography sx={{ fontSize: 16, opacity: 0.92 }}>{item}</Typography>
              </Stack>
            ))}
          </Stack>

          <Box
            sx={{
              mt: 5,
              display: "flex",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            {[
              { label: "Clients", value: "1.2k" },
              { label: "Devis", value: "340" },
              { label: "Factures", value: "289" },
            ].map((item) => (
              <Box
                key={item.label}
                sx={{
                  px: 2,
                  py: 1.4,
                  borderRadius: 2,
                  bgcolor: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  minWidth: 110,
                }}
              >
                <Typography variant="caption" sx={{ opacity: 0.7 }}>{item.label}</Typography>
                <Typography variant="h6" sx={{ mt: 0.4, fontWeight: 700 }}>{item.value}</Typography>
              </Box>
            ))}
          </Box>
        </Box>

        <Card
          elevation={0}
          sx={{
            borderRadius: 0,
            borderLeft: "1px solid rgba(148, 163, 184, 0.2)",
            background: "linear-gradient(180deg, rgba(255,255,255,0.95), rgba(248,250,252,1))",
          }}
        >
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Stack spacing={3}>
              <Box sx={{ display: "flex", justifyContent: "center" }}>
                <Avatar
                  sx={{
                    width: 72,
                    height: 72,
                    bgcolor: "primary.main",
                    boxShadow: "0 16px 32px rgba(37, 99, 235, 0.35)",
                  }}
                >
                  <LoginIcon sx={{ fontSize: 34 }} />
                </Avatar>
              </Box>

              <Box>
                <Typography variant="h4" align="center" sx={{ fontWeight: 700 }}>
                  Se connecter
                </Typography>
                <Typography variant="body2" align="center" color="text.secondary" sx={{ mt: 1 }}>
                  Accédez à votre espace de gestion
                </Typography>
              </Box>

              <Box component="form" onSubmit={handleSubmit} noValidate>
                <Stack spacing={2.5}>
                  {error && (
                    <Alert severity="error" sx={{ borderRadius: 2 }}>
                      {error}
                    </Alert>
                  )}

                  <TextField
                    name="email"
                    type="email"
                    label="Email"
                    value={form.email}
                    onChange={handleChange}
                    fullWidth
                    required
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Email color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <TextField
                    name="password"
                    type={showPassword ? "text" : "password"}
                    label="Mot de passe"
                    value={form.password}
                    onChange={handleChange}
                    fullWidth
                    required
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock color="action" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label="toggle password visibility"
                            onClick={() => setShowPassword((prev) => !prev)}
                            edge="end"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    fullWidth
                    sx={{
                      py: 1.4,
                      borderRadius: 2,
                      fontWeight: 700,
                      textTransform: "none",
                      boxShadow: "0 18px 35px rgba(37, 99, 235, 0.32)",
                    }}
                  >
                    {loading ? "Connexion..." : "Se connecter"}
                  </Button>
                </Stack>
              </Box>

              <Divider>
                <Typography variant="caption" color="text.secondary">
                  ou
                </Typography>
              </Divider>

              <Typography variant="body2" align="center" color="text.secondary">
                Pas encore inscrit ? {" "}
                <Link component={RouterLink} to="/register" underline="hover" fontWeight={600}>
                  Créer un compte
                </Link>
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}