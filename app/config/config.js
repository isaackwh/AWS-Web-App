
const AWS = require("aws-sdk");

const client = new AWS.SecretsManager({
    region: process.env.AWS_REGION || "us-east-1"
});

const secretName = "Mydbsecret";

async function loadConfig() {
    try {
        const data = await client.getSecretValue({
            SecretId: secretName
        }).promise();

        if (!data.SecretString) {
            throw new Error("SecretString is empty.");
        }

        const secret = JSON.parse(data.SecretString);

        const config = {
            APP_DB_HOST: secret.host,
            APP_DB_USER: secret.user,
            APP_DB_PASSWORD: secret.password,
            APP_DB_NAME: secret.db,
            APP_DB_PORT: 3306
        };

        const missing = Object.entries(config)
            .filter(([key, value]) =>
                key !== "APP_DB_PORT" &&
                (!value || typeof value !== "string")
            )
            .map(([key]) => key);

        if (missing.length > 0) {
            throw new Error(
                `Missing database configuration: ${missing.join(", ")}`
            );
        }

        console.log("Successfully loaded application database credentials.");
        console.log("Database host:", config.APP_DB_HOST);
        console.log("Database name:", config.APP_DB_NAME);

        return config;

    } catch (error) {
        console.error(
            "Failed to load application database configuration:",
            error.message
        );

        throw error;
    }
}

module.exports = { loadConfig };
