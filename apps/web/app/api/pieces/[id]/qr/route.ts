import QRCode from "qrcode";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!UUID_RE.test(id)) {
    return new Response("invalid piece id", { status: 400 });
  }
  const url = `${new URL(req.url).origin}/p/${id}`;
  const svg = await QRCode.toString(url, { type: "svg", margin: 1, width: 280 });
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
}