
const AWS = require('aws-sdk');

const client = new AWS.SecretsManager({
    region: 'us-east-1'
});

const secretName = 'Mydbsecret';

async function loadConfig() {
    try {
        const data = await client.getSecretValue({
            SecretId: secretName
        }).promise();

        const secret = JSON.parse(data.SecretString);

        const config = {
            APP_DB_HOST: process.env.APP_DB_HOST || secret.host,
            APP_DB_USER: process.env.APP_DB_USER || secret.user,
            APP_DB_PASSWORD: process.env.APP_DB_PASSWORD || secret.password,
            APP_DB_NAME: process.env.APP_DB_NAME || secret.db
        };

        for (const [key, value] of Object.entries(config)) {
            if (!value) {
                throw new Error(`Missing configuration: ${key}`);
            }
        }

        console.log('Successfully loaded database configuration.');

        return config;

    } catch (err) {
        console.error('Failed to load database configuration:', err.message);
        throw err;
    }
}

module.exports = loadConfig;
