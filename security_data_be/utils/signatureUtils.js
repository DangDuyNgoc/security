import crypto from "crypto";

export const signChallenge = (privateKeyPem, challenge) => {
    const sign = crypto.createSign("SHA256");
    sign.update(challenge);
    sign.end();
    return sign.sign(privateKeyPem, "base64");
};

export const verifySignature = (publicKeyPem, challenge, signature) => {
    const verify = crypto.createVerify("SHA256");
    verify.update(challenge);
    verify.end();
    return verify.verify(publicKeyPem, signature, "base64");
};
