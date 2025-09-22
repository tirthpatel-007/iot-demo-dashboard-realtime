const mqtt = require("mqtt");

const brokerUrl = process.env.MQTT_BROKER;
const topic = "machine/teltonika01/data";

const client = mqtt.connect(brokerUrl, {
  username: process.env.MQTT_USERNAME,
  password: process.env.MQTT_PASSWORD,
  reconnectPeriod: 1000,
  connectTimeout: 30 * 1000,
  rejectUnauthorized: true,
});

module.exports = { client, topic };