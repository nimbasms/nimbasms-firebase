const functions = require("firebase-functions/v1");
const {initializeApp} = require("firebase-admin/app");
const {getAuth} = require("firebase-admin/auth");
const {Client} = require("nimbasms");
const {sendMessage, addContact} = require("./handlers");

initializeApp();

const deps = {
  claim: "nimbasms",
  verifyIdToken: (token) => getAuth().verifyIdToken(token),
  senderName: () => process.env.NIMBASMS_SENDER_NAME,
  createClient: () => new Client({
    SERVICE_ID: process.env.NIMBASMS_ACCOUNT_SID,
    SECRET_TOKEN: process.env.NIMBASMS_AUTH_TOKEN,
  }),
};

exports.sendMessage = functions.https.onRequest(sendMessage(deps));
exports.addContact = functions.https.onRequest(addContact(deps));
