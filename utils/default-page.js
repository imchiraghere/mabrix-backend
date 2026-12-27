export function renderDefaultPage({ apiPrefix = "/api/v1", environment = "development", uptimeSeconds = "0.0", runtime = "node" } = {}) {
    const safePrefix = String(apiPrefix).replace(/[<>&"']/g, "");
    const safeEnv = String(environment).replace(/[<>&"']/g, "");
    const safeRuntime = String(runtime).replace(/[<>&"']/g, "");

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MABRIX Digital Connect API</title>
  <style>
    :root {
      color-scheme: dark;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
      background:
        radial-gradient(circle at 20% 20%, rgba(249, 115, 22, 0.16), transparent 40%),
        radial-gradient(circle at 80% 80%, rgba(251, 191, 36, 0.12), transparent 40%),
        #070b22;
      color: #f8fafc;
    }
    .card {
      width: 100%;
      max-width: 560px;
      background: rgba(12, 17, 48, 0.88);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 24px;
      padding: 36px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5);
      backdrop-filter: blur(16px);
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.12);
      border: 1px solid rgba(16, 185, 129, 0.3);
      color: #34d399;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      margin-bottom: 20px;
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #34d399;
      box-shadow: 0 0 12px #34d399;
    }
    h1 {
      font-size: 28px;
      line-height: 1.2;
      font-weight: 800;
      letter-spacing: -0.02em;
      margin-bottom: 10px;
    }
    h1 span {
      color: #fbbf24;
    }
    p {
      color: #cbd5e1;
      font-size: 14px;
      line-height: 1.6;
      margin-bottom: 24px;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
      margin-bottom: 24px;
    }
    .stat {
      background: rgba(7, 11, 34, 0.8);
      border: 1px solid rgba(255, 255, 255, 0.07);
      border-radius: 14px;
      padding: 12px 14px;
    }
    .stat-label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #94a3b8;
      margin-bottom: 4px;
      font-weight: 600;
    }
    .stat-value {
      font-size: 14px;
      font-weight: 700;
      color: #f8fafc;
      word-break: break-all;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 20px;
    }
    a.btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 10px 16px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 700;
      text-decoration: none;
      transition: opacity 0.2s ease, transform 0.2s ease;
    }
    a.btn:hover {
      opacity: 0.92;
      transform: translateY(-1px);
    }
    .btn-primary {
      background: linear-gradient(135deg, #f97316, #fbbf24);
      color: #070b22;
    }
    .btn-secondary {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.14);
      color: #e2e8f0;
    }
    .footer {
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      padding-top: 16px;
      font-size: 12px;
      color: #64748b;
      display: flex;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    @media (max-width: 480px) {
      .card { padding: 24px; }
      .grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <main class="card">
    <div class="badge"><span class="dot"></span> API Running</div>
    <h1>MABRIX <span>Digital Connect</span> API</h1>
    <p>Backend REST API service is live and ready. All dynamic content, authentication, and CMS endpoints are served under <code>${safePrefix}</code>.</p>

    <section class="grid">
      <div class="stat">
        <div class="stat-label">API Prefix</div>
        <div class="stat-value">${safePrefix}</div>
      </div>
      <div class="stat">
        <div class="stat-label">Environment</div>
        <div class="stat-value">${safeEnv}</div>
      </div>
      <div class="stat">
        <div class="stat-label">Runtime</div>
        <div class="stat-value">${safeRuntime}</div>
      </div>
      <div class="stat">
        <div class="stat-label">Uptime</div>
        <div class="stat-value">${uptimeSeconds}s</div>
      </div>
    </section>

    <div class="actions">
      <a class="btn btn-primary" href="/health">Health Check</a>
      <a class="btn btn-secondary" href="${safePrefix}/settings">Settings API</a>
      <a class="btn btn-secondary" href="${safePrefix}/pages">Pages API</a>
    </div>

    <div class="footer">
      <span>MABRIX Digital Connect</span>
      <span>v1.0.0</span>
    </div>
  </main>
</body>
</html>`;
}
