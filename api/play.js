// Serves the widget as a normal web page at "/" (mock ChatGPT) so judges/teammates can try it in a browser.
const { widgetHtml } = require("../lib/mcp");

module.exports = (req, res) => {
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(widgetHtml());
};
