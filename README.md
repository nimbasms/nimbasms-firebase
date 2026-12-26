# nimbasms-firebase
Firebase extension for the Nimba SMS API

**Author**: Nimba SMS (**[https://www.nimbasms.com](https://www.nimbasms.com)**)

**Details**: Use this extension to send messages (SMS) and create contacts with the [Nimba SMS API](https://developers.nimbasms.com) from authenticated HTTP functions.

### Who can call the functions

Both functions only accept `POST` requests that carry a Firebase ID token with the custom claim `nimbasms: true`. Being signed in is not enough. Grant the claim from a trusted environment, only to users allowed to spend your SMS credit:

```js
await admin.auth().setCustomUserClaims(uid, { nimbasms: true });
```

The user must refresh their ID token (`user.getIdToken(true)`) after the claim is granted. A revoked claim stops working when the current ID token expires, within one hour.

### Send a message

```js
await fetch(SEND_MESSAGE_URL, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${await user.getIdToken()}`,
  },
  body: JSON.stringify({ to: "+224623000000", message: "Hello from Firebase!" }),
});
```

| Function | Field | Description |
| --- | --- | --- |
| `sendMessage` | `to` | Phone number, 8 to 15 digits with an optional leading `+` |
| `sendMessage` | `message` | Text of the message, 1600 characters at most |
| `addContact` | `name` | Name of the contact |
| `addContact` | `numero` | Phone number of the contact |
| `addContact` | `groups` | Optional list of group names |

The sender name always comes from the extension configuration.

#### Additional setup

* Enable [Firebase Authentication](https://firebase.google.com/docs/auth) in your project
* You will need an approved [Nimba SMS SenderName](https://www.nimbasms.com/app/campaigns/sender-names)

#### Billing
To install an extension, your project must be on the [Blaze (pay as you go) plan](https://firebase.google.com/pricing)

- You will be charged a small amount (typically around $0.01/month) for the Firebase resources required by this extension (even if it is not used).
- This extension uses other Firebase and Google Cloud Platform services, which have associated charges if you exceed the service’s free tier:
  - Cloud Functions (Node.js 22 runtime. [See FAQs](https://firebase.google.com/support/faq#extensions-pricing))
  - Cloud Secret Manager

Usage of this extension also requires you to have a [Nimba SMS Account](https://www.nimbasms.com/)

**Configuration Parameters:**

* Nimba SMS Service ID (SID): available in your dashboard.

* Nimba SMS Auth Token: available in your dashboard, stored in Secret Manager.

* Sender name: approved sender name used for every message.

* Country Region: `GN` by default.

Never commit `extensions/*.env` files: they hold your credentials.

# Build and deploy
Run the tests with `cd functions && npm ci && npm test`.

Update the version in `extension.yaml` and `CHANGELOG.md`, push to `main`, then run `firebase ext:dev:upload nimbasmsapi/nimbasmsapi`.
