
const mongoose = require("mongoose");

const auditSchema = new mongoose.Schema(
  {
    success: {
      type: Boolean,
      required: true,
    },

    message: {
      type: String,
      default: "",
    },

    url: {
      type: String,
      required: true,
    },

    strategy: {
      type: String,
      enum: ["mobile", "desktop"],
      default: "mobile",
    },

    analyzedAt: {
      type: Date,
      default: Date.now,
    },

    scores: {
      performance: {
        type: Number,
        default: 0,
      },
      accessibility: {
        type: Number,
        default: 0,
      },
      bestPractices: {
        type: Number,
        default: 0,
      },
      seo: {
        type: Number,
        default: 0,
      },
    },

    metrics: {
      lcp: { type: Number, default: null },
      cls: { type: Number, default: null },
      inp: { type: Number, default: null },
      tbt: { type: Number, default: null },
      fcp: { type: Number, default: null },
      speedIndex: { type: Number, default: null },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Audit", auditSchema);
