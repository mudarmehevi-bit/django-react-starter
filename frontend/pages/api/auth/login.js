const getBackendUrl = () => process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ detail: "Method not allowed" });
  }

  try {
    const backendRes = await fetch(`${getBackendUrl()}/api/token/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });

    const data = await backendRes.json();
    if (!backendRes.ok) {
      return res.status(backendRes.status).json(data);
    }

    const accessToken = data.access || data.token;
    if (!accessToken) {
      return res.status(502).json({ detail: "Access token missing from Django response" });
    }

    const isProd = process.env.NODE_ENV === "production";
    const secureFlag = isProd ? "; Secure" : "";
    const username = encodeURIComponent(req.body?.username || "user");

    res.setHeader("Set-Cookie", [
      `jwt_token=${accessToken}; HttpOnly; Path=/; SameSite=Lax; Max-Age=3600${secureFlag}`,
      `jwt_user=${username}; Path=/; SameSite=Lax; Max-Age=3600${secureFlag}`,
    ]);

    return res.status(200).json({
      authenticated: true,
      user: { username: req.body?.username || "user" },
    });
  } catch (error) {
    return res.status(502).json({ detail: error.message || "Auth proxy error" });
  }
}