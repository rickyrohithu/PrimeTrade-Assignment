export const logger = {
  info: (message, meta = {}) => {
    log("INFO", message, meta);
  },
  warn: (message, meta = {}) => {
    log("WARN", message, meta);
  },
  error: (message, meta = {}) => {
    log("ERROR", message, meta);
  },
  debug: (message, meta = {}) => {
    if (process.env.NODE_ENV !== "production") {
      log("DEBUG", message, meta);
    }
  },
};

function log(level, message, meta) {
  const timestamp = new Date().toISOString();
  const logData = {
    timestamp,
    level,
    message,
    ...meta,
  };

  if (process.env.NODE_ENV === "production") {
    // In production, log in structured JSON format (best for Logstash, CloudWatch, Datadog)
    console.log(JSON.stringify(logData));
  } else {
    // In development, log in human-readable colored format
    const colors = {
      INFO: "\x1b[32m",  // Green
      WARN: "\x1b[33m",  // Yellow
      ERROR: "\x1b[31m", // Red
      DEBUG: "\x1b[36m", // Cyan
    };
    const reset = "\x1b[0m";
    const color = colors[level] || "";

    console.log(
      `[${timestamp}] ${color}${level}${reset}: ${message}`,
      Object.keys(meta).length > 0 ? JSON.stringify(meta) : ""
    );
  }
}
