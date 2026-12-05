import type { IncomingMessage, ServerResponse } from "node:http";
import { handleAnalyze } from "../../server/geminiHttp.js";

export const config = {
  api: { bodyParser: false },
  maxDuration: 60,
};

export default function handler(req: IncomingMessage, res: ServerResponse) {
  return handleAnalyze(req, res, process.cwd());
}
