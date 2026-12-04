
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const mustacheExpress = require("mustache-express");
const favicon = require("serve-favicon");

const supplier = require("./app/controller/supplier.controller");
const Supplier = require("./app/models/supplier.model");
const config = require("./app/config/config");

const app = express();

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(cors());
app.options("*", cors());

app.engine("html", mustacheExpress());
app.set("view engine", "html");
app.set("views", __dirname + "/views");

app.use(express.static("public"));
app.use(favicon(__dirname + "/public/img/favicon.ico"));

// Routes
app.get("/", (req, res) => {
    res.render("home", {});
});

app.get("/students/", supplier.findAll);

app.get("/supplier-add", (req, res) => {
    res.render("supplier-add", {});
});

app.post("/supplier-add", supplier.create);

app.get("/supplier-update/:id", supplier.findOne);
app.post("/supplier-update", supplier.update);

app.post("/supplier-remove/:id", supplier.remove);
app.post("/supplier-remove-bulk", supplier.removeMany);

app.get("/students/import", (req, res) => {
    res.render("supplier-import", {});
});

app.post("/students/import", supplier.importCsv);
app.get("/students/import-template", supplier.downloadTemplate);

app.get("/students/export", supplier.exportExcel);

// 404 handler
app.use((req, res, next) => {
    res.status(404).render("404", {});
});

// Initialize database before starting server
async function startApp() {
    try {
        console.log("Loading AWS Secrets Manager configuration...");

        const dbConfig = await config.loadConfig();

        // Initialize the shared database model
        Supplier.initialize(dbConfig);

        console.log("Database configuration initialized.");

        const app_port = process.env.APP_PORT || 3000;

        app.listen(app_port, () => {
            console.log(
                `Server is running on port ${app_port}.`
            );
        });

    } catch (error) {
        console.error("Application startup failed:", error.message);
        process.exit(1);
    }
}

startApp();
