import type { Plugin } from "vite";
import { handleAnalyze, handleLine, handleTranscribe } from "./geminiHttp.ts";

export function geminiAnalyzePlugin(root: string): Plugin {
  return {
    name: "gemini-analyze",
    configureServer(server) {
      server.middlewares.use("/api/gemini/analyze", (req, res) => {
        void handleAnalyze(req, res, root);
      });
      server.middlewares.use("/api/gemini/line", (req, res) => {
        void handleLine(req, res, root);
      });
      server.middlewares.use("/api/gemini/transcribe", (req, res) => {
        void handleTranscribe(req, res, root);
      });
    },
  };
}
