// Run every test in a zone that is not the operator's, so device-zone leaks fail loudly.
// Set here, before workers start: Node caches the zone after the first Date use.
module.exports = () => {
  process.env.TZ = 'America/New_York';
};
