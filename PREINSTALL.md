Use this extension to send messages (SMS) and create contacts with the [Nimba SMS API](https://developers.nimbasms.com) from authenticated HTTP functions.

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

Before installing this extension, make sure:

* You have enabled [Firebase Authentication](https://firebase.google.com/docs/auth) in your Firebase project
* You have a [Nimba SMS account](https://www.nimbasms.com) and an approved [sender name](https://www.nimbasms.com/app/campaigns/sender-names)
