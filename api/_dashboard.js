// Serves the admin dashboard markup (api/_dashboard.html) to logged-in admins only.
// The HTML lives in its own file so it can be edited like any normal page.
const fs = require("fs");
const path = require("path");
module.exports = fs.readFileSync(path.join(__dirname, "_dashboard.html"), "utf8");
