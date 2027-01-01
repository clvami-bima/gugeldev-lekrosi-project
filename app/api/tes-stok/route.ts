import { connection } from "next/server";
import { getStock } from "@/lib/tools";

export async function GET() {
  await connection();
  return Response.json(await getStock());
}
