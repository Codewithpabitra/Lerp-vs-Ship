import { connection } from "next/server";
import { runs } from "../../../lib/mongo";

export async function GET() {
  await connection(); // keep this outside try, so catch doesn't swallow it
  try {
    const col = await runs();
    const [top, total, larped] = await Promise.all([
      col.find({}, { projection: { _id: 0, nickname: 1, shipped: 1 } }).sort({ shipped: -1, flex: 1 }).limit(5).toArray(),
      col.countDocuments(),
      col.countDocuments({ outcome: { $ne: "shipped" } }),
    ]);
    return Response.json({ top, larpedPct: total ? Math.round((larped / total) * 100) : 0 });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}

export async function POST(req: Request) {
  const fail = (error: string, status: number) => Response.json({ error }, { status });
  const b = await req.json().catch(() => null);
  const nickname = typeof b?.nickname === "string" ? b.nickname.trim() : "";
  const ok = (n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= 100;

  if (!/^[\p{L}\p{N} _-]{2,16}$/u.test(nickname))
    return fail("Use 2–16 letters, numbers, spaces, _ or -", 400);
  if (typeof b.playerId !== "string" || !b.playerId || b.playerId.length > 40 ||
      !ok(b.shipped) || !ok(b.flex) || !["shipped", "larped", "burnout"].includes(b.outcome) ||
      (b.outcome === "shipped" && b.shipped < 60))
    return fail("Invalid score", 400);

  try {
    await (await runs()).updateOne(
      { nicknameKey: nickname.toLowerCase(), playerId: b.playerId },
      { $set: { nickname, shipped: b.shipped, flex: b.flex, outcome: b.outcome, createdAt: new Date() } },
      { upsert: true },
    );
    return Response.json({ ok: true });
  } catch (e) {
    if ((e as { code?: number }).code === 11000) return fail("That nickname is taken", 409);
    return fail("Couldn’t save. Try again.", 503);
  }
}
