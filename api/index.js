import main from '../dist/main.js';

export default async function handler(req, res) {
  return main(req, res);
}
