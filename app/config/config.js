
const AWS = require("aws-sdk");

const client = new AWS.SecretsManager({
    region: "us-east-1"
});

const secretName = "rds!db-a1ba5da9-0a8c-432c-b9c2-097267c2bf28";

async function loadConfig() {
    const data = await client.getSecretValue({
        SecretId: secretName
    }).promise();

    const secret = JSON.parse(data.SecretString);

    return {
        APP_DB_HOST: "database-1.co4pi5rr48tf.us-east-1.rds.amazonaws.com",
        APP_DB_USER: secret.username,
        APP_DB_PASSWORD: secret.password,
        APP_DB_NAME: "STUDENTS"
    };
}

module.exports = loadConfig;
