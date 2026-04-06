const Record = require("../models/Record");

// CREATE record
exports.createRecord = async (req, res) => {
  try {
    const { amount, type, category, date, notes } = req.body;

    const record = new Record({
      user: req.user.id,
      amount,
      type,
      category,
      date,
      notes
    });

    await record.save();

    res.status(201).json(record);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

// GET all records
exports.getRecords = async (req, res) => {
  try {
    const records = await Record.find({ user: req.user.id });

    res.json(records);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

// UPDATE record
exports.updateRecord = async (req, res) => {
    try {
        const record = await Record.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!record) return res.status(404).json({ message: "Record not found" });

        record.amount = req.body.amount || record.amount;
        record.type = req.body.type || record.type;
        record.category = req.body.category || record.category;
        record.notes = req.body.notes || record.notes;

        const updatedRecord = await record.save();
        res.json(updatedRecord);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// DELETE record
exports.deleteRecord = async (req, res) => {
    try {
        const record = await Record.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!record) return res.status(404).json({ message: "Record not found" });

        res.json({ message: "Record deleted successfully" });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
// FILTER records
exports.filterRecords = async (req, res) => {
    try {
        const { type, category, startDate, endDate } = req.query;

        // Build query dynamically
        let query = { user: req.user.id };

        if (type) query.type = type;
        if (category) query.category = category;
        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }

        const records = await Record.find(query);
        res.json(records);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
// DASHBOARD stats
exports.dashboardStats = async (req, res) => {
    try {
        const records = await Record.find({ user: req.user.id });

        const totalIncome = records
            .filter(r => r.type === "income")
            .reduce((sum, r) => sum + r.amount, 0);

        const totalExpense = records
            .filter(r => r.type === "expense")
            .reduce((sum, r) => sum + r.amount, 0);

        const netBalance = totalIncome - totalExpense;

        // Category-wise summary
        const categoryStats = {};
        records.forEach(r => {
            if (!categoryStats[r.category]) categoryStats[r.category] = 0;
            categoryStats[r.category] += r.amount;
        });

        res.json({ totalIncome, totalExpense, netBalance, categoryStats });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};