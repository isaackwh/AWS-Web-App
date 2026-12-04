
const AWS = require("aws-sdk");

const client = new AWS.SecretsManager({
    region: "us-east-1"
});

const secretName = "YOUR_RDS_SECRET_NAME";

const config = {};

async function loadConfig() {
    const data = await client.getSecretValue({
        SecretId: secretName
    }).promise();

    const secret = JSON.parse(data.SecretString);

    config.APP_DB_HOST = "database-1.co4pi5rr48tf.us-east-1.rds.amazonaws.com";
    config.APP_DB_USER = secret.username;
    config.APP_DB_PASSWORD = secret.password;
    config.APP_DB_NAME = "STUDENTS";

    console.log("Successfully loaded database configuration.");

    return config;
}

module.exports = loadConfig;
