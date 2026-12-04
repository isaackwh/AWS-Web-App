
const AWS = require("aws-sdk");

const client = new AWS.SecretsManager({
    region: process.env.AWS_REGION || "us-east-1"
});

// Secret 1: Application configuration
const appSecretName = "Mydbsecret";

// Secret 2: RDS-managed master credentials
const rdsSecretName =
    "rds!db-a1ba5da9-0a8c-432c-b9c2-097267c2bf28";

async function loadConfig() {
    try {
        console.log("Retrieving database secrets from AWS...");

        // Retrieve both secrets
        const [appResponse, rdsResponse] = await Promise.all([
            client.getSecretValue({
                SecretId: appSecretName
            }).promise(),

            client.getSecretValue({
                SecretId: rdsSecretName
            }).promise()
        ]);

        // Parse secret JSON
        const appSecret = JSON.parse(appResponse.SecretString);
        const rdsSecret = JSON.parse(rdsResponse.SecretString);

        // Combine configuration and credentials
        const config = {
            APP_DB_HOST: appSecret.host,
            APP_DB_NAME: appSecret.db,
            APP_DB_USER: rdsSecret.username,
            APP_DB_PASSWORD: rdsSecret.password,
            APP_DB_PORT: 3306
        };

        // Validate required configuration
        const requiredFields = [
            "APP_DB_HOST",
            "APP_DB_NAME",
            "APP_DB_USER",
            "APP_DB_PASSWORD"
        ];

        for (const field of requiredFields) {
            if (
                typeof config[field] !== "string" ||
                config[field].trim() === ""
            ) {
                throw new Error(
                    `Missing or invalid database configuration: ${field}`
                );
            }
        }

        console.log("Successfully retrieved both AWS secrets.");
        console.log("Database host:", config.APP_DB_HOST);
        console.log("Database name:", config.APP_DB_NAME);
        console.log("Database username:", config.APP_DB_USER);

        return config;

    } catch (error) {
        console.error(
            "Failed to retrieve database secrets:",
            error.message
        );

        throw error;
    }
}

module.exports = { loadConfig };
