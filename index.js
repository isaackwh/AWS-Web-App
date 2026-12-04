const loadConfig = require("./app/config/config");
const Supplier = require("./app/models/supplier.model");
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors")
const supplier = require("./app/controller/supplier.controller");
const app = express();
const mustacheExpress = require("mustache-express")
const favicon = require('serve-favicon');

// parse requests of content-type: application/json
app.use(bodyParser.json());
// parse requests of content-type: application/x-www-form-urlencoded
app.use(bodyParser.urlencoded({extended: true}));
app.use(cors());
app.options("*", cors());
app.engine("html", mustacheExpress())
app.set("view engine", "html")
app.set("views", __dirname + "/views")
app.use(express.static('public'));
app.use(favicon(__dirname + "/public/img/favicon.ico"));

// list all the students
app.get("/", (req, res) => {
    res.render("home", {});
});
app.get("/students/", supplier.findAll);
// show the add suppler form
app.get("/supplier-add", (req, res) => {
    res.render("supplier-add", {});
});
// receive the add supplier POST
app.post("/supplier-add", supplier.create);
// show the update form
app.get("/supplier-update/:id", supplier.findOne);
// receive the update POST
app.post("/supplier-update", supplier.update);
// receive the POST to delete a supplier
app.post("/supplier-remove/:id", supplier.remove);
// receive the POST to delete several suppliers at once
app.post("/supplier-remove-bulk", supplier.removeMany);
// import students from a CSV file
app.get("/students/import", (req, res) => {
    res.render("supplier-import", {});
});
app.post("/students/import", supplier.importCsv);
app.get("/students/import-template", supplier.downloadTemplate);
// download the student list as an Excel file
app.get("/students/export", supplier.exportExcel);
// handle 404
app.use(function (req, res, next) {
    res.status(404).render("404", {});
})


// Load database configuration before starting the server
async function startServer() {
    try {
        const dbConfig = await loadConfig();

        // Initialize the database model
        Supplier.initialize(dbConfig);

        // Start Express
        const app_port = process.env.APP_PORT || 3000;

        app.listen(app_port, () => {
            console.log(`Server is running on port ${app_port}.`);
        });

    } catch (error) {
        console.error("Application startup failed:", error);
        process.exit(1);
    }
}

startServer();
