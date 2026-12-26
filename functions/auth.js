const BEARER = /^Bearer (.+)$/i;

/**
 * Tells whether the request carries a Firebase ID token allowed to use the
 * Nimba SMS account.
 * @param {object} req HTTP request.
 * @param {object} deps Token verifier and name of the required custom claim.
 * @return {Promise<number>} 200 when allowed, otherwise the HTTP error status.
 */
async function authorize(req, {verifyIdToken, claim}) {
  const match = BEARER.exec(req.get("authorization") || "");
  if (!match) return 401;
  try {
    const token = await verifyIdToken(match[1]);
    // Any visitor may be able to sign up, so a valid token is not enough.
    return token[claim] === true ? 200 : 403;
  } catch (error) {
    return 401;
  }
}

module.exports = {authorize};
