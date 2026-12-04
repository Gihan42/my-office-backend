import type { IncomingMessage, ServerResponse } from 'http';

// Load compiled NestJS handler from dist/main (built by `npm run build` with full decorator metadata)
const mainModule = require('../dist/main') as {
  default: (req: IncomingMessage, res: ServerResponse) => Promise<unknown>;
};

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
) {
  return mainModule.default(req, res);
}
