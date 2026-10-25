import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { getQuotes,
         deleteQuote,
            updateQuote,
            updateQuoteStatus,
            duplicateQuote,
       } from "./quoteSlice";
import { createInvoiceFromQuote } from "../invoices/invoiceSlice";
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Typography,
  Button,
  TextField,
  MenuItem,

  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
const QuoteList = () => {
  const dispatch = useDispatch();

  const { quotes, loading, error } = useSelector(
    (state) => state.quotes
  );

  const [editQuote, setEditQuote] = useState(null);

  const [form, setForm] = useState({
    description: "",
    quantity: 1,
    price: 0,
    status: "draft",
  });
  const [search, setSearch] = useState("");
const [filterStatus, setFilterStatus] = useState("all");

const canEdit = (status) => status === "draft";

  const canSend = (status) => status === "draft";

  const canAcceptReject = (status) =>
    status === "sent" || status === "viewed";
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(getQuotes());
  }, [dispatch]);

  const handleEditClick = (quote) => {
    setEditQuote(quote);

    setForm({
      description: quote.items[0]?.description || "",
      quantity: quote.items[0]?.quantity || 1,
      price: quote.items[0]?.price || 0,
      status: quote.status,
    });
  };

  const handleUpdate = (e) => {
    e.preventDefault();

    dispatch(
      updateQuote({
        id: editQuote._id,
        data: {
          client: editQuote.client._id,
          status: form.status,
          items: [
            {
              description: form.description,
              quantity: Number(form.quantity),
              price: Number(form.price),
            },
          ],
        },
      })
    );

    setEditQuote(null);

    setForm({
      description: "",
      quantity: 1,
      price: 0,
      status: "draft",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "accepted":
        return "success";

      case "rejected":
        return "error";

      case "sent":
        return "warning";

      case "viewed":
        return "info";

      case "expired":
        return "secondary";

      case "draft":
        return "default";

      default:
        return "default";
    }
  };

  if (loading)
    return <Typography>Chargement...</Typography>;

  if (error)
    return (
      <Typography color="error">
        {error}
      </Typography>
    );

  const filteredQuotes = quotes.filter((quote) => {
  const matchSearch =
    quote.quoteNumber
      ?.toLowerCase()
      .includes(search.toLowerCase()) ||
    quote.client?.companyName
      ?.toLowerCase()
      .includes(search.toLowerCase());

  const matchStatus =
    filterStatus === "all"
      ? true
      : quote.status === filterStatus;

  return matchSearch && matchStatus;
});

  return (
    <Box sx={{ p: 3 }}>
      <Box
  sx={{
    display: "flex",
    gap: 2,
    mb: 3,
    flexWrap: "wrap",
  }}
>
  <TextField
    label="Rechercher un devis"
    value={search}
    onChange={(e) =>
      setSearch(e.target.value)
    }
    sx={{ minWidth: 300 }}
  />

  <TextField
    select
    label="Statut"
    value={filterStatus}
    onChange={(e) =>
      setFilterStatus(e.target.value)
    }
    sx={{ width: 180 }}
  >
    <MenuItem value="all">
      Tous
    </MenuItem>

    <MenuItem value="draft">
      Brouillon
    </MenuItem>

    <MenuItem value="sent">
      Envoyé
    </MenuItem>

    <MenuItem value="viewed">
      Vu
    </MenuItem>

    <MenuItem value="accepted">
      Accepté
    </MenuItem>

    <MenuItem value="rejected">
      Refusé
    </MenuItem>

    <MenuItem value="expired">
      Expiré
    </MenuItem>
  </TextField>
</Box>
      <Typography
        variant="h4"
        fontWeight="bold"
        mb={3}
      >
        Liste des devis
      </Typography>

      <Dialog
  open={Boolean(editQuote)}
  onClose={() => setEditQuote(null)}
  maxWidth="md"
  fullWidth
>
  <DialogTitle>
    Modifier le devis
  </DialogTitle>

  <form onSubmit={handleUpdate}>
    <DialogContent>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          mt: 1,
        }}
      >
        <TextField
          label="Description"
          value={form.description}
          onChange={(e) =>
            setForm({
              ...form,
              description: e.target.value,
            })
          }
          fullWidth
        />

        <TextField
          label="Quantité"
          type="number"
          value={form.quantity}
          onChange={(e) =>
            setForm({
              ...form,
              quantity: e.target.value,
            })
          }
        />

        <TextField
          label="Prix"
          type="number"
          value={form.price}
          onChange={(e) =>
            setForm({
              ...form,
              price: e.target.value,
            })
          }
        />

        <TextField
          select
          label="Statut"
          value={form.status}
          onChange={(e) =>
            setForm({
              ...form,
              status: e.target.value,
            })
          }
        >
          <MenuItem value="draft">
            Brouillon
          </MenuItem>

          <MenuItem value="sent">
            Envoyé
          </MenuItem>

          <MenuItem value="viewed">
            Vu
          </MenuItem>

          <MenuItem value="accepted">
            Accepté
          </MenuItem>

          <MenuItem value="rejected">
            Refusé
          </MenuItem>

          <MenuItem value="expired">
            Expiré
          </MenuItem>
        </TextField>
      </Box>
    </DialogContent>

    <DialogActions>
      <Button
        onClick={() =>
          setEditQuote(null)
        }
      >
        Annuler
      </Button>

      <Button
        type="submit"
        variant="contained"
      >
        Enregistrer
      </Button>
    </DialogActions>
  </form>
</Dialog>

      {quotes.length === 0 ? (
        <Typography>
          Aucun devis trouvé
        </Typography>
      ) : (
        <TableContainer
          component={Paper}
          sx={{
            borderRadius: 3,
            boxShadow: 3,
          }}
        >
          <Table>
            <TableHead
              sx={{
                backgroundColor:
                  "#f5f5f5",
              }}
            >
              <TableRow>
                <TableCell>
                  N° Devis
                </TableCell>

                <TableCell>
                  Client
                </TableCell>

                <TableCell>
                  Statut
                </TableCell>

                <TableCell>
                  Total
                </TableCell>

                <TableCell>
                  Expiration
                </TableCell>

                <TableCell>
                  Date création
                </TableCell>

                <TableCell>
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {filteredQuotes.map((quote) => (
                <TableRow
                  key={quote._id}
                  hover
                >
                  <TableCell>
                    {
                      quote.quoteNumber
                    }
                  </TableCell>

                  <TableCell>
                    {
                      quote.client
                        ?.companyName
                    }
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={
                        quote.status
                      }
                      color={getStatusColor(
                        quote.status
                      )}
                      size="small"
                    />
                  </TableCell>

                  <TableCell>
                    <Typography fontWeight="bold">
                      {
                        quote.totalAmount
                      }{" "}
                      {
                        quote.currency
                      }
                    </Typography>
                  </TableCell>

                  <TableCell>
                    {quote.expiryDate
                      ? new Date(
                          quote.expiryDate
                        ).toLocaleDateString()
                      : "-"}
                  </TableCell>

                  <TableCell>
                    {new Date(
                      quote.createdAt
                    ).toLocaleDateString()}
                  </TableCell>

                 <TableCell>
  {canEdit(quote.status) && (
    <Button
      size="small"
      startIcon={<EditIcon />}
      onClick={() => handleEditClick(quote)}
    >
      Modifier
    </Button>
  )}

  {canSend(quote.status) && (
    <Button
      size="small"
      color="warning"
      onClick={() =>
        dispatch(
          updateQuoteStatus({
            id: quote._id,
            status: "sent",
          })
        )
      }
    >
      Envoyer
    </Button>
  )}

  {canAcceptReject(quote.status) && (
    <>
      <Button
        size="small"
        color="success"
        onClick={() =>
          dispatch(
            updateQuoteStatus({
              id: quote._id,
              status: "accepted",
            })
          )
        }
      >
        Accepter
      </Button>

      <Button
        size="small"
        color="error"
        onClick={() =>
          dispatch(
            updateQuoteStatus({
              id: quote._id,
              status: "rejected",
            })
          )
        }
      >
        Refuser
      </Button>
    </>
  )}

  {quote.status === "accepted" && (
    <Button
      size="small"
      color="primary"
      onClick={async () => {
        const resultAction = await dispatch(createInvoiceFromQuote(quote._id));

        if (createInvoiceFromQuote.fulfilled.match(resultAction)) {
          navigate(`/invoices/${resultAction.payload._id}`);
        } else {
          alert(resultAction.payload || "Impossible de créer la facture.");
        }
      }}
    >
      Créer facture
    </Button>
  )}

  {(quote.status === "accepted" ||
    quote.status === "rejected") && (
    <Typography
      variant="caption"
      color="text.secondary"
    >
      Devis finalisé
    </Typography>
  )}
<Button
  size="small"
  color="info"
  onClick={() => {
    if (
      window.confirm(
        "Dupliquer ce devis ?"
      )
    ) {
      dispatch(
        duplicateQuote(quote._id)
      );
    }
  }}
>
  Dupliquer
</Button>
  <Button
    size="small"
    color="secondary"
    startIcon={<PictureAsPdfIcon />}
    onClick={() =>
      window.open(
        `http://localhost:5000/api/quotes/pdf/${quote._id}`,
        "_blank"
      )
    }
  >
    PDF
  </Button>

  <Button
    size="small"
    color="error"
    startIcon={<DeleteIcon />}
    onClick={() => {
      if (
        window.confirm(
          "Supprimer ce devis ?"
        )
      ) {
        dispatch(deleteQuote(quote._id));
      }
    }}
  >
    Supprimer
  </Button>
  <Button
  size="small"
  onClick={() =>
    navigate(`/quotes/${quote._id}`)
  }
>
  Voir
</Button>
</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default QuoteList;
