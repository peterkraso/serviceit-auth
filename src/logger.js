// Prosty logger w formacie JSON (jedna linia = jeden wpis),
// czytelny dla narzędzi zbierających logi (np. Grafana Loki, Sentry).
function write(stream, level, message, details = {}) {
  const entry = { time: new Date().toISOString(), level, message, ...details };
  stream.write(JSON.stringify(entry) + '\n');
}

const logger = {
  info: (message, details) => write(process.stdout, 'info', message, details),
  error: (message, details) => write(process.stderr, 'error', message, details),
};

module.exports = { logger };
