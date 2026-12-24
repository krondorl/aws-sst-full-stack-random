/*
  MIT License
  Copyright (c) 2026– Adam Burucs
*/

import { createServer } from "node:http";
import { randomInt } from "node:crypto";

const PORT = 3000;

const server = createServer((req, res) => {
  if (req.method === "GET" && req.url === "/random") {
    res.writeHead(200, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });

    res.end(
      JSON.stringify({
        number: randomInt(1, 101),
      }),
    );

    return;
  }

  res.writeHead(404);
  res.end("Not found");
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
