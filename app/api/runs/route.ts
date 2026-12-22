import { connection } from "next/server";
import { runs } from "../../../lib/mongo";

const fail = (error: string, status: number) => Response.json({ error }, { status });
const isScore = (n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= 100;

export async function GET() {
  await connection();
  try {
    const col = await runs();
    const [top, total, larped] = await Promise.all([
      col.find({}, { projection: { _id: 0, nickname: 1, shipped: 1 } }).sort({ shipped: -1, flex: 1 }).limit(5).toArray(),
      col.countDocuments(),
      col.countDocuments({ outcome: { $ne: "shipped" } }),
    ]);
    return Response.json({ top, larpedPct: total ? Math.round((larped / total) * 100) : 0 });
  } catch (e) {
    console.error(e);
    return fail("Leaderboard unavailable", 503);
  }
}

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const nickname = typeof b?.nickname === "string" ? b.nickname.trim() : "";

  if (!/^[\p{L}\p{N} _-]{2,16}$/u.test(nickname)) return fail("Use 2–16 letters, numbers, spaces, _ or -", 400);
  if (typeof b.playerId !== "string" || !b.playerId || b.playerId.length > 40 ||
    !isScore(b.shipped) || !isScore(b.flex) || !["shipped", "larped", "burnout"].includes(b.outcome))
    return fail("Invalid score", 400);

  const nicknameKey = nickname.toLowerCase();
  try {
    await (await runs()).insertOne({
      nickname,
      nicknameKey,
      shipped: b.shipped,
      flex: b.flex,
      outcome: b.outcome,
      createdAt: new Date(),
    });
    return Response.json({ ok: true }, { status: 201 });
  } catch (e) {
    if ((e as { code?: number }).code === 11000) return fail("That nickname is taken", 409);
    console.error(e);
    return fail("Couldn’t save. Try again.", 503);
  }
}