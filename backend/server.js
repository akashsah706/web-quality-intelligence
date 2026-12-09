
const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const axios = require("axios");
const net = require("net");
const mongoose = require("mongoose");
const Audit = require("./models/Audit");

const app = express();

// ========================================
// ENVIRONMENT CHECK
// ========================================

if (process.env.PAGESPEED_API_KEY) {
  console.log("PageSpeed API key loaded successfully!");
} else {
  console.log("PageSpeed API key is missing!");
}

if (process.env.MONGODB_URI) {
  console.log("MongoDB connection string loaded!");
} else {
  console.log("MongoDB connection string is missing!");
}

// ========================================
// MIDDLEWARE
// ========================================

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// ========================================
// COMMON URL VALIDATION
// ========================================

function validateWebsiteUrl(url) {
  try {
    if (typeof url !== "string" || !url.trim()) {
      return null;
    }

    const website = new URL(url.trim());

    if (!["http:", "https:"].includes(website.protocol)) {
      return null;
    }

    if (!website.hostname.includes(".")) {
      return null;
    }

    const hostname = website.hostname.toLowerCase();

    if (
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname.endsWith(".local") ||
      hostname.endsWith(".internal")
    ) {
      return null;
    }

    if (net.isIP(hostname)) {
      return null;
    }

    if (website.username || website.password) {
      return null;
    }

    return website;
  } catch {
    return null;
  }
}

// ========================================
// COMMON SCORE VALIDATION
// ========================================

function validateScores(scores) {
  const fields = [
    "performance",
    "accessibility",
    "bestPractices",
    "seo",
  ];

  if (!scores || typeof scores !== "object") {
    return false;
  }

  return fields.every(
    (field) =>
      typeof scores[field] === "number" &&
      Number.isFinite(scores[field]) &&
      scores[field] >= 0 &&
      scores[field] <= 100
  );
}

// ========================================
// COMMON METRICS
// ========================================

function sanitizeMetrics(metrics = {}) {
  const fields = [
    "lcp",
    "cls",
    "inp",
    "tbt",
    "fcp",
    "speedIndex",
  ];

  const cleanMetrics = {};

  fields.forEach((field) => {
    const value = metrics?.[field];

    cleanMetrics[field] =
      typeof value === "number" && Number.isFinite(value)
        ? value
        : null;
  });

  return cleanMetrics;
}

// ========================================
// HOME ROUTE
// ========================================

app.get("/", (req, res) => {
  res.send("Web Quality Intelligence API is running!");
});

// ========================================
// HEALTH CHECK ROUTE
// ========================================

app.get("/api/health", (req, res) => {
  const databaseConnected =
    mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    message: "Backend server is working!",
    database: databaseConnected
      ? "Connected"
      : "Disconnected",
  });
});

// ========================================
// WEBSITE PERFORMANCE ANALYSIS API
// ========================================

app.post("/api/analyze", async (req, res) => {
  try {
    if (!process.env.PAGESPEED_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "PageSpeed API key is missing!",
      });
    }

    const { url, strategy = "mobile" } = req.body;

    if (!url || typeof url !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid website URL.",
      });
    }

    const website = validateWebsiteUrl(url);

    if (!website) {
      return res.status(400).json({
        success: false,
        message: "Invalid or unsupported public website URL.",
      });
    }

    if (!["mobile", "desktop"].includes(strategy)) {
      return res.status(400).json({
        success: false,
        message: "Strategy must be mobile or desktop.",
      });
    }

    const apiUrl = new URL(
      "https://www.googleapis.com/pagespeedonline/v5/runPagespeed"
    );

    apiUrl.searchParams.set("url", website.toString());
    apiUrl.searchParams.set("key", process.env.PAGESPEED_API_KEY);
    apiUrl.searchParams.set("strategy", strategy);

    apiUrl.searchParams.append("category", "PERFORMANCE");
    apiUrl.searchParams.append("category", "ACCESSIBILITY");
    apiUrl.searchParams.append("category", "BEST_PRACTICES");
    apiUrl.searchParams.append("category", "SEO");

    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, 60000);

    let response;

    try {
      response = await fetch(apiUrl, {
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({
        success: false,
        message:
          data.error?.message ||
          "Google PageSpeed API request failed.",
      });
    }

    const lighthouseResult = data.lighthouseResult;

    if (!lighthouseResult) {
      return res.status(502).json({
        success: false,
        message: "Lighthouse analysis data is unavailable.",
      });
    }

    const categories = lighthouseResult.categories;
    const audits = lighthouseResult.audits;

    const scores = {
      performance: Math.round(
        (categories.performance?.score ?? 0) * 100
      ),

      accessibility: Math.round(
        (categories.accessibility?.score ?? 0) * 100
      ),

      bestPractices: Math.round(
        (categories["best-practices"]?.score ?? 0) * 100
      ),

      seo: Math.round(
        (categories.seo?.score ?? 0) * 100
      ),
    };

    const metrics = {
      lcp:
        audits["largest-contentful-paint"]?.numericValue ?? null,

      cls:
        audits["cumulative-layout-shift"]?.numericValue ?? null,

      inp:
        audits["interaction-to-next-paint"]?.numericValue ?? null,

      tbt:
        audits["total-blocking-time"]?.numericValue ?? null,

      fcp:
        audits["first-contentful-paint"]?.numericValue ?? null,

      speedIndex:
        audits["speed-index"]?.numericValue ?? null,
    };

    return res.json({
      success: true,
      message: "Website analysis completed successfully!",
      url: website.toString(),
      strategy,
      scores,
      metrics,
    });
  } catch (error) {
    console.error("Analysis error:", error);

    if (error.name === "AbortError") {
      return res.status(504).json({
        success: false,
        message: "Website analysis timed out. Please try again.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong while analyzing the website.",
    });
  }
});

// ========================================
// SECURITY ANALYSIS API
// ========================================

app.post("/api/security-analyze", async (req, res) => {
  try {
    const { url } = req.body;

    if (!url || typeof url !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid website URL.",
      });
    }

    const website = validateWebsiteUrl(url);

    if (!website) {
      return res.status(400).json({
        success: false,
        message: "Invalid or unsupported public website URL.",
      });
    }

    const response = await axios.get(website.toString(), {
      timeout: 15000,
      maxRedirects: 0,
      maxContentLength: 5 * 1024 * 1024,
      validateStatus: () => true,
      headers: {
        "User-Agent": "WebIQ-Security-Scanner/1.0",
      },
    });

    const headers = response.headers;
    const isHttps = website.protocol === "https:";

    let ssl = {
      applicable: isHttps,
      valid: false,
      issuer: null,
      validFrom: null,
      validTo: null,
    };

    if (isHttps) {
      const socket =
        response.request?.res?.socket ||
        response.request?.socket;

      const certificate = socket?.getPeerCertificate?.();

      if (
        socket?.authorized === true &&
        certificate &&
        Object.keys(certificate).length > 0
      ) {
        ssl = {
          applicable: true,
          valid: true,
          issuer:
            certificate.issuer?.O ||
            certificate.issuer?.CN ||
            "Unknown",
          validFrom: certificate.valid_from || null,
          validTo: certificate.valid_to || null,
        };
      }
    }

    const headerChecks = [
      {
        name: "Strict-Transport-Security",
        key: "strict-transport-security",
        description: "Enforces secure HTTPS connections.",
      },
      {
        name: "Content-Security-Policy",
        key: "content-security-policy",
        description: "Helps prevent cross-site scripting attacks.",
      },
      {
        name: "X-Content-Type-Options",
        key: "x-content-type-options",
        description: "Helps prevent MIME type sniffing.",
      },
      {
        name: "X-Frame-Options",
        key: "x-frame-options",
        description: "Helps protect against clickjacking.",
      },
      {
        name: "Referrer-Policy",
        key: "referrer-policy",
        description: "Controls referrer information sharing.",
      },
      {
        name: "Permissions-Policy",
        key: "permissions-policy",
        description: "Controls access to browser features.",
      },
    ];

    const securityHeaders = headerChecks.map((header) => {
      const value = headers[header.key];

      return {
        name: header.name,
        present: Boolean(value),
        value: value || null,
        description: header.description,
      };
    });

    let score = 0;

    if (isHttps) {
      score += 25;
    }

    if (ssl.valid) {
      score += 25;
    }

    const presentHeaders = securityHeaders.filter(
      (header) => header.present
    ).length;

    score += Math.round(
      (presentHeaders / securityHeaders.length) * 50
    );

    const recommendations = [];

    if (!isHttps) {
      recommendations.push({
        issue: "HTTPS is not enabled",
        recommendation:
          "Install an SSL/TLS certificate and configure your website to use HTTPS.",
        severity: "high",
      });
    }

    if (isHttps && !ssl.valid) {
      recommendations.push({
        issue: "SSL certificate could not be verified",
        recommendation:
          "Check your SSL certificate, certificate chain and expiration date.",
        severity: "high",
      });
    }

    securityHeaders.forEach((header) => {
      if (!header.present) {
        recommendations.push({
          issue: `${header.name} header is missing`,
          recommendation: header.description,
          severity: "medium",
        });
      }
    });

    let status = "Poor";

    if (score >= 80) {
      status = "Good";
    } else if (score >= 50) {
      status = "Needs Improvement";
    }

    return res.json({
      success: true,
      message: "Security analysis completed successfully!",
      url: website.toString(),

      websiteStatus: {
        httpStatus: response.status,
        reachable: response.status < 500,
      },

      security: {
        score,
        status,

        https: {
          enabled: isHttps,
          secure: isHttps && ssl.valid,
        },

        ssl,
        headers: securityHeaders,
        presentHeaders,
        totalHeaders: securityHeaders.length,
      },

      recommendations,
    });
  } catch (error) {
    console.error("Security analysis error:", error.message);

    if (
      error.code === "ECONNABORTED" ||
      error.code === "ETIMEDOUT"
    ) {
      return res.status(504).json({
        success: false,
        message: "Security analysis timed out.",
      });
    }

    return res.status(502).json({
      success: false,
      message:
        "Unable to connect to the website. Check the URL and try again.",
    });
  }
});

// ========================================
// SAVE AUDIT REPORT TO MONGODB
// ========================================

app.post("/api/audits", async (req, res) => {
  try {
    const {
      success,
      message,
      url,
      strategy = "mobile",
      scores,
      metrics,
      analyzedAt,
    } = req.body;

    if (typeof success !== "boolean" || !url || !scores) {
      return res.status(400).json({
        success: false,
        message: "Success, URL and scores are required.",
      });
    }

    const website = validateWebsiteUrl(url);

    if (!website) {
      return res.status(400).json({
        success: false,
        message: "Invalid website URL.",
      });
    }

    if (!["mobile", "desktop"].includes(strategy)) {
      return res.status(400).json({
        success: false,
        message: "Strategy must be mobile or desktop.",
      });
    }

    if (!validateScores(scores)) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid audit scores.",
      });
    }

    let auditDate = new Date();

    if (analyzedAt) {
      const parsedDate = new Date(analyzedAt);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid analysis date.",
        });
      }

      auditDate = parsedDate;
    }

    const newAudit = await Audit.create({
      success,
      message:
        typeof message === "string" ? message : "",
      url: website.toString(),
      strategy,
      scores,
      metrics: sanitizeMetrics(metrics),
      analyzedAt: auditDate,
    });

    return res.status(201).json({
      success: true,
      message: "Audit saved successfully!",
      audit: newAudit,
    });
  } catch (error) {
    console.error("Error saving audit:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save audit.",
    });
  }
});

// ========================================
// GET ALL AUDIT REPORTS
// ========================================

app.get("/api/audits", async (req, res) => {
  try {
    const audits = await Audit.find()
      .sort({ analyzedAt: -1 });

    return res.status(200).json({
      success: true,
      totalAudits: audits.length,
      audits,
    });
  } catch (error) {
    console.error("Error fetching audits:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch audit reports.",
    });
  }
});

// ========================================
// GET SINGLE AUDIT REPORT
// ========================================

app.get("/api/audits/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid audit ID.",
      });
    }

    const audit = await Audit.findById(id);

    if (!audit) {
      return res.status(404).json({
        success: false,
        message: "Audit report not found.",
      });
    }

    return res.status(200).json({
      success: true,
      audit,
    });
  } catch (error) {
    console.error("Error fetching single audit:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch audit report.",
    });
  }
});

// ========================================
// DELETE SINGLE AUDIT REPORT
// ========================================

app.delete("/api/audits/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid audit ID.",
      });
    }

    const deletedAudit = await Audit.findByIdAndDelete(id);

    if (!deletedAudit) {
      return res.status(404).json({
        success: false,
        message: "Audit report not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Audit report deleted successfully!",
    });
  } catch (error) {
    console.error("Error deleting audit:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete audit report.",
    });
  }
});

// ========================================
// DELETE ALL AUDIT REPORTS
// ========================================

app.delete("/api/audits", async (req, res) => {
  try {
    const result = await Audit.deleteMany({});

    return res.status(200).json({
      success: true,
      message: "All audit reports deleted successfully!",
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("Error clearing audit history:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to clear audit history.",
    });
  }
});

// ========================================
// NOT FOUND ROUTE
// ========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found.",
  });
});

// ========================================
// GLOBAL ERROR HANDLER
// ========================================

app.use((error, req, res, next) => {
  console.error("Server error:", error);

  if (error instanceof SyntaxError && error.status === 400) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body.",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
});

// ========================================
// START SERVER WITH MONGODB
// ========================================

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing in .env file.");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected successfully!");

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("MongoDB connection failed:");
    console.error(error);

    if (error.reason?.servers) {
      for (const [address, server] of error.reason.servers) {
        console.log("Server:", address);
        console.log("Server type:", server.type);
        console.log("Server error:", server.error?.message);
      }
    }

    process.exit(1);
  }
}

startServer();
