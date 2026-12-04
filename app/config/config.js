
const AWS = require('aws-sdk');

const client = new AWS.SecretsManager({
    region: 'us-east-1'
});

const secretName = 'Mydbsecret';

async function loadConfig() {
    let secretConfig = {};

    try {
        const data = await client.getSecretValue({
            SecretId: secretName
        }).promise();

        secretConfig = JSON.parse(data.SecretString);

        console.log('Successfully retrieved Mydbsecret');

    } catch (err) {
        console.error('Failed to retrieve Mydbsecret:', err.message);
        throw err;
    }

    const config = {
        APP_DB_HOST: process.env.APP_DB_HOST || secretConfig.host,
        APP_DB_USER: process.env.APP_DB_USER || secretConfig.user,
        APP_DB_PASSWORD: process.env.APP_DB_PASSWORD || secretConfig.password,
        APP_DB_NAME: process.env.APP_DB_NAME || secretConfig.db
    };

    for (const [key, value] of Object.entries(config)) {
        if (!value) {
            throw new Error(`Missing database configuration: ${key}`);
        }
    }

    return config;
}

module.exports = loadConfig();
