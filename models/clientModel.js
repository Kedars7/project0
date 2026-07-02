const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({

    clientId: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },

    capacity: {
        type: Number,
        required: true,
        min: 1,
    },

    refillRate: {
        type: Number,
        required: true,
        min: 1,
    },

    plan: {
        type: String,
        enum: ["free", "premium", "enterprise"],
        default: "free",
    },

    enabled: {
        type: Boolean,
        default: true
    },
}, { timestamps: true });

const Client = mongoose.model('Client', clientSchema);

module.exports = Client;