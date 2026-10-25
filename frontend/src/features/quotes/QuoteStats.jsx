import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getQuoteStats } from "./quoteSlice";

import {
  Card,
  CardContent,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import DescriptionIcon from "@mui/icons-material/Description";
import DraftsIcon from "@mui/icons-material/Drafts";
import SendIcon from "@mui/icons-material/Send";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

const QuoteStats = () => {
  const dispatch = useDispatch();

  const { stats } = useSelector((state) => state.quotes);

  useEffect(() => {
    dispatch(getQuoteStats());
  }, [dispatch]);

  const cards = [
    { title: "Total devis", value: stats.totalQuotes, icon: <DescriptionIcon color="primary" />, color: "#dbeafe" },
    { title: "Brouillons", value: stats.draftQuotes, icon: <DraftsIcon color="warning" />, color: "#fef3c7" },
    { title: "Envoyés", value: stats.sentQuotes, icon: <SendIcon color="info" />, color: "#dbeafe" },
    { title: "Acceptés", value: stats.acceptedQuotes, icon: <CheckCircleIcon color="success" />, color: "#dcfce7" },
    { title: "Refusés", value: stats.rejectedQuotes, icon: <CancelIcon color="error" />, color: "#fee2e2" },
    { title: "CA potentiel", value: `${stats.totalRevenue} DZD`, icon: <TrendingUpIcon color="secondary" />, color: "#ede9fe" },
  ];

  return (
    <Grid container spacing={2} mb={3}>
      {cards.map((card) => (
        <Grid item xs={12} sm={6} md={2} key={card.title}>
          <Card
            variant="outlined"
            sx={{
              height: "100%",
              borderRadius: 3,
              border: "1px solid rgba(148,163,184,0.14)",
              background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
            }}
          >
            <CardContent sx={{ p: 2.2 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.2 }}>
                <Typography variant="body2" color="text.secondary">{card.title}</Typography>
                <Stack
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: 2,
                    background: card.color,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {card.icon}
                </Stack>
              </Stack>

              <Typography variant="h5" fontWeight={700}>{card.value}</Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export default QuoteStats;