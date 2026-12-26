const {expect} = require("chai");
const {sendMessage, addContact} = require("../handlers");

const TOKENS = {
  allowed: {uid: "1", nimbasms: true},
  visitor: {uid: "2"},
  truthy: {uid: "3", nimbasms: "true"},
};

const setup = ({fail = false} = {}) => {
  const calls = [];
  const create = async (body) => {
    if (fail) throw new Error("secret upstream detail");
    calls.push(body);
    return {messageid: "m-1"};
  };
  return {
    calls,
    deps: {
      claim: "nimbasms",
      senderName: () => "NIMBA",
      createClient: () => ({messages: {create}, contacts: {create}}),
      verifyIdToken: async (token) => {
        if (!TOKENS[token]) throw new Error("invalid");
        return TOKENS[token];
      },
    },
  };
};

const call = async (handler, {token, body, method = "POST"}) => {
  const res = {};
  res.status = (code) => Object.assign(res, {code});
  res.send = (data) => Object.assign(res, {data});
  const get = () => token && `Bearer ${token}`;
  await handler({method, body, get}, res);
  return res;
};

const SMS = {to: "+224620000000", message: "Bonjour"};
const CONTACT = {name: "Awa", numero: "+224620000000", groups: ["VIP"]};

for (const [name, handler, body] of [
  ["sendMessage", sendMessage, SMS], ["addContact", addContact, CONTACT],
]) {
  describe(`${name} access`, () => {
    for (const [token, code] of [
      [undefined, 401], ["forged", 401], ["visitor", 403], ["truthy", 403],
    ]) {
      it(`answers ${code} for token ${token}`, async () => {
        const {deps, calls} = setup();
        expect((await call(handler(deps), {token, body})).code).to.equal(code);
        expect(calls).to.deep.equal([]);
      });
    }

    it("rejects other methods", async () => {
      const {deps} = setup();
      const res = await call(handler(deps), {
        token: "allowed", body, method: "GET",
      });
      expect(res.code).to.equal(405);
    });

    it("does not leak upstream errors", async () => {
      const {deps} = setup({fail: true});
      const res = await call(handler(deps), {token: "allowed", body});
      expect(res.code).to.equal(502);
      expect(JSON.stringify(res.data)).not.to.include("secret");
    });
  });
}

describe("sendMessage input", () => {
  it("always uses the configured sender name", async () => {
    const {deps, calls} = setup();
    const body = {...SMS, sendername: "BANK"};
    const res = await call(sendMessage(deps), {token: "allowed", body});
    expect(res.code).to.equal(200);
    expect(calls).to.deep.equal([
      {to: [SMS.to], message: SMS.message, sender_name: "NIMBA"},
    ]);
  });

  for (const body of [
    undefined, {}, {...SMS, to: ["+224620000000"]}, {...SMS, to: "abc"},
    {...SMS, message: " "}, {...SMS, message: "a".repeat(1601)},
  ]) {
    it(`rejects ${JSON.stringify(body || null).slice(0, 50)}`, async () => {
      const {deps, calls} = setup();
      const res = await call(sendMessage(deps), {token: "allowed", body});
      expect(res.code).to.equal(400);
      expect(calls).to.deep.equal([]);
    });
  }
});

describe("addContact input", () => {
  it("creates the contact", async () => {
    const {deps, calls} = setup();
    const res = await call(addContact(deps), {token: "allowed", body: CONTACT});
    expect(res.code).to.equal(200);
    expect(calls).to.deep.equal([CONTACT]);
  });

  it("rejects groups that are not a list", async () => {
    const {deps} = setup();
    const body = {...CONTACT, groups: "VIP"};
    const res = await call(addContact(deps), {token: "allowed", body});
    expect(res.code).to.equal(400);
  });
});
