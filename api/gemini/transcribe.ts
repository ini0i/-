import type { IncomingMessage, ServerResponse } from "node:http";
import { handleTranscribe } from "../../server/geminiHttp.js";

export const config = {
  api: { bodyParser: false },
  maxDuration: 60,
};

export default function handler(req: IncomingMessage, res: ServerResponse) {
  return handleTranscribe(req, res, process.cwd());
}
