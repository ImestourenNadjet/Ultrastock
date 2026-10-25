import { AppBar, Toolbar, Typography, Chip, Avatar, Box, Stack } from "@mui/material";
import { useSelector } from "react-redux";

export default function Topbar() {
  const { user } = useSelector((state) => state.auth);

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        background: "rgba(255,255,255,0.8)",
        backdropFilter: "blur(14px)",
        color: "text.primary",
        borderBottom: "1px solid rgba(148, 163, 184, 0.2)",
      }}
    >
      <Toolbar sx={{ minHeight: 78, px: 3 }}>
        <Typography sx={{ flexGrow: 1, fontWeight: 700, fontSize: { xs: 18, md: 22 } }}>
          UltraStock Dashboard
        </Typography>

        <Stack direction="row" spacing={1.5} alignItems="center">
          <Chip
            label={user?.role ?? "guest"}
            color={user?.role === "admin" ? "error" : "success"}
            size="small"
            sx={{ fontWeight: 600 }}
          />

          <Typography variant="body2" color="text.secondary" sx={{ display: { xs: "none", sm: "block" } }}>
            {user?.email ?? "loading..."}
          </Typography>

          <Avatar
            sx={{
              width: 36,
              height: 36,
              bgcolor: "primary.main",
              fontWeight: 700,
            }}
          >
            {user?.email?.charAt(0)?.toUpperCase() || "U"}
          </Avatar>
        </Stack>
      </Toolbar>
    </AppBar>
  );
}