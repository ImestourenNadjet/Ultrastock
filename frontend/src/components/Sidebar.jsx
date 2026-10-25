import { Drawer, List, ListItemButton, ListItemIcon, ListItemText, Box } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import SettingsIcon from "@mui/icons-material/Settings";
import { useLocation, useNavigate } from "react-router-dom";
import DescriptionIcon from "@mui/icons-material/Description";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";

const menuItems = [
  { text: "Dashboard", icon: <DashboardIcon />, path: "/dashboard" },
  { text: "Clients", icon: <PeopleIcon />, path: "/clients" },
  { text: "Devis", icon: <DescriptionIcon />, path: "/quotes" },
   {text: "Factures", icon: <ReceiptLongIcon />, path: "/invoices" },
   { text: "Products", icon: <Inventory2Icon />, path: "/products" },
  { text: "Settings", icon: <SettingsIcon />, path: "/settings" },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: 240,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: 240,
          boxSizing: "border-box",
          backgroundColor: "#111827",
          color: "white",
          borderRight: "none",
        },
      }}
    >
      <Box sx={{ mt: 2 }}>
        <Box
  sx={{
    p: 3,
    fontSize: "1.4rem",
    fontWeight: 700,
    color: "white",
  }}
>
  UltraStock
</Box>

        <List>
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;

            return (
              <ListItemButton
                key={item.text}
                onClick={() => navigate(item.path)}
                selected={isActive}
                sx={{
                  mx: 1,
                  borderRadius: 2,
                  "&:hover": {
  backgroundColor: "#1F2937",
},
                  "&.Mui-selected": {
                    backgroundColor: "primary.main",
                    color: "white",
                    "& .MuiListItemIcon-root": {
                      color: "white",
                    },
                    
                  },
                }}
              >
                <ListItemIcon
  sx={{
    color: isActive ? "white" : "#9CA3AF",
    minWidth: 40,
  }}
>
  {item.icon}
</ListItemIcon>

                <ListItemText primary={item.text} />
              </ListItemButton>
            );
          })}
        </List>

      </Box>
    </Drawer>
  );
}




