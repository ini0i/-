import type { IncomingMessage, ServerResponse } from "node:http";
import { handleLine } from "../../server/geminiHttp.js";

export const config = {
  api: { bodyParser: false },
  maxDuration: 60,
};

export default function handler(req: IncomingMessage, res: ServerResponse) {
  return handleLine(req, res, process.cwd());
}
