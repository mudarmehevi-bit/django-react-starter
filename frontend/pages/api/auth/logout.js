export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ detail: "Method not allowed" });
  }

  res.setHeader("Set-Cookie", [
    "jwt_token=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0",
    "jwt_user=; Path=/; SameSite=Lax; Max-Age=0",
  ]);
  return res.status(200).json({ authenticated: false });
}