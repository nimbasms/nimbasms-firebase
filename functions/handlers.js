const {authorize} = require("./auth");

const PHONE = /^\+?[0-9]{8,15}$/;
const MESSAGE_MAX_LENGTH = 1600;
const ERRORS = {
  401: "Authentification requise.",
  403: "Accès refusé.",
  405: "Méthode non autorisée.",
};

const isText = (value) => typeof value === "string" && value.trim() !== "";
const isPhone = (value) => typeof value === "string" && PHONE.test(value);

/**
 * Wraps an action with the method, identity and input checks.
 * @param {object} deps Client factory and authorization settings.
 * @param {object} action Input parser, API call and log label.
 * @return {Function} HTTP handler.
 */
function guarded(deps, {parse, run, label}) {
  return async (req, res) => {
    const status = req.method === "POST" ? await authorize(req, deps) : 405;
    if (status !== 200) {
      res.status(status).send({success: false, error: ERRORS[status]});
      return;
    }
    const input = parse(req.body || {});
    if (!input) {
      res.status(400).send({
        success: false, error: "Des informations sont manquantes.",
      });
      return;
    }
    try {
      const result = await run(deps.createClient(), input);
      res.status(200).send({success: true, result});
    } catch (error) {
      console.error(`${label} failed:`, error.message);
      res.status(502).send({success: false, error: `${label} failed`});
    }
  };
}

const sendMessage = (deps) => guarded(deps, {
  label: "sendMessage",
  parse: ({to, message}) => {
    const valid = isPhone(to) && isText(message) &&
      message.length <= MESSAGE_MAX_LENGTH;
    return valid ? {to, message} : null;
  },
  run: (client, {to, message}) => client.messages.create({
    to: [to], message, sender_name: deps.senderName(),
  }),
});

const addContact = (deps) => guarded(deps, {
  label: "addContact",
  parse: ({name, numero, groups}) => {
    const valid = isText(name) && isPhone(numero) &&
      (groups === undefined || Array.isArray(groups));
    return valid ? {name, numero, groups} : null;
  },
  run: (client, contact) => client.contacts.create(contact),
});

module.exports = {sendMessage, addContact};
