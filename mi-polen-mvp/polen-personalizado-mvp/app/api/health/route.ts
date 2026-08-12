export async function GET() {
  return Response.json({
    ok: true,
    service: "polen-personalizado",
    timestamp: new Date().toISOString()
  });
}
