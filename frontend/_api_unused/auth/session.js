export default function handler(req, res) {
  const cookies = req.headers.cookie || "";
  const tokenMatch = cookies.match(/(?:^|;\s*)jwt_token=([^;]+)/);
  const userMatch = cookies.match(/(?:^|;\s*)jwt_user=([^;]+)/);

  if (!tokenMatch) {
    return res.status(200).json({ authenticated: false, user: null });
  }

  return res.status(200).json({
    authenticated: true,
    user: { username: userMatch ? decodeURIComponent(userMatch[1]) : "user" },
  });
}