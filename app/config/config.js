
const AWS = require("aws-sdk");

const client = new AWS.SecretsManager({
    region: "us-east-1"
});

// RDS-managed Secrets Manager secret
const secretName = "rds!db-a1ba5da9-0a8c-432c-b9c2-097267c2bf28";

// Shared configuration object.
// supplier.model.js will import this same object.
const config = {
    APP_DB_HOST: null,
    APP_DB_USER: null,
    APP_DB_PASSWORD: null,
    APP_DB_NAME: "STUDENTS"
};

async function loadConfig() {
    try {
        const data = await client.getSecretValue({
            SecretId: secretName
        }).promise();

        const secret = JSON.parse(data.SecretString);

        config.APP_DB_HOST =
            "database-1.co4pi5rr48tf.us-east-1.rds.amazonaws.com";

        config.APP_DB_USER = secret.username;
        config.APP_DB_PASSWORD = secret.password;
        config.APP_DB_NAME = "STUDENTS";

        if (!config.APP_DB_USER || !config.APP_DB_PASSWORD) {
            throw new Error("Missing database credentials in secret.");
        }

        console.log("Successfully loaded RDS credentials.");
        console.log("Database host:", config.APP_DB_HOST);
        console.log("Database user:", config.APP_DB_USER);
        console.log("Database name:", config.APP_DB_NAME);

        return config;

    } catch (error) {
        console.error("Failed to load RDS credentials:", error.message);
        throw error;
    }
}

config.loadConfig = loadConfig;

module.exports = config;
