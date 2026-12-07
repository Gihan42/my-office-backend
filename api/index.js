const main = require('../dist/main');

module.exports = async function handler(req, res) {
  const fn = main.default || main;
  return fn(req, res);
};
