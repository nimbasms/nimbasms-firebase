## Version 0.0.1

Initial release of the _Nimba SMS_ extension.


## Version 1.0.0

First release 1.0.1 release of the _Nimba SMS_ extension.
Add SendMessage and addContact functions


## Version 1.0.1

Update release 1.0.1 release of the _Nimba SMS_ extension.
Add SendMessage and addContact functions


## Version 1.0.2

Update release 1.0.2 release of the _Nimba SMS_ extension.
Update type of parameters


## Version 1.0.3

Update release 1.0.3 release of the _Nimba SMS_ extension.
Add logo icon


## Version 2.0.0

Security release with breaking changes.
- `sendMessage` and `addContact` require a Firebase ID token with the custom claim `nimbasms: true`
- The sender name comes from the new `NIMBASMS_SENDER_NAME` parameter; `sendername` in the request is ignored
- `addContact` works again
- The Cloud Firestore role is no longer requested
- Node.js 22 runtime and updated dependencies
