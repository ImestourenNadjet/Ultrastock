import Client from "../models/Client.js";

//
// CREATE CLIENT
//
export const createClient = async (req, res) => {
  try {
    const userId = req.user?.userId;

    const client = await Client.create({
      ...req.body,
      createdBy: userId,
    });

    res.status(201).json(client);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//
// GET ALL CLIENTS (user only)
//
export const getAllClients = async (req, res) => {
  try {
    const userId = req.user?.userId;

    const clients = await Client.find({ createdBy: userId }).sort(
      "-createdAt"
    );

    res.status(200).json(clients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//
// GET ONE CLIENT
//
export const getClientById = async (req, res) => {
  try {
    const userId = req.user?.userId;

    const client = await Client.findOne({
      _id: req.params.id,
      createdBy: userId,
    });

    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }

    res.status(200).json(client);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//
// UPDATE CLIENT
//
export const updateClient = async (req, res) => {
  try {
    const userId = req.user?.userId;

    const client = await Client.findOneAndUpdate(
      {
        _id: req.params.id,
        createdBy: userId,
      },
      req.body,
      { new: true }
    );

    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }

    res.status(200).json(client);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//
// DELETE CLIENT
//
export const deleteClient = async (req, res) => {
  try {
    const userId = req.user?.userId;

    const client = await Client.findOneAndDelete({
      _id: req.params.id,
      createdBy: userId,
    });

    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }

    res.status(200).json({ message: "Client deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// GET CLIENT STATS
export const getClientStats = async (req, res) => {
  try {
    const total = await Client.countDocuments({
      createdBy: req.user.userId,
    });

    res.json({ totalClients: total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


