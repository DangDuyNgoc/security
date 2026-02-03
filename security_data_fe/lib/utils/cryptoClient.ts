
export function base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
}

/**
 * Convert ArrayBuffer to base64 string
 */
export function arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

/**
 * Decrypt user's private key using system secret
 */
export async function decryptPrivateKey(
    encryptedKeyBase64: string,
    userPassphrase: string
): Promise<string> {
    const packedBuffer = base64ToArrayBuffer(encryptedKeyBase64);
    const packedArray = new Uint8Array(packedBuffer);

    // Cấu trúc: 16 byte IV + 16 byte Tag + Data
    const iv = packedArray.slice(0, 16);
    const authTag = packedArray.slice(16, 32);
    const encryptedData = packedArray.slice(32);

    const key = await getEncryptionKey(userPassphrase);

    const combined = new Uint8Array(encryptedData.byteLength + authTag.byteLength);
    combined.set(new Uint8Array(encryptedData), 0);
    combined.set(new Uint8Array(authTag), encryptedData.byteLength);

    const decrypted = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: iv, tagLength: 128 },
        key,
        combined
    );

    return new TextDecoder().decode(decrypted);
}

/**
 * Import RSA private key from PEM format
 */
export async function importRsaPrivateKey(pemKey: string): Promise<CryptoKey> {
    // Remove PEM header/footer and newlines
    const pemContents = pemKey
        .replace('-----BEGIN PRIVATE KEY-----', '')
        .replace('-----END PRIVATE KEY-----', '')
        .replace(/\s/g, '');

    const binaryDer = base64ToArrayBuffer(pemContents);

    return await crypto.subtle.importKey(
        'pkcs8',
        binaryDer,
        {
            name: 'RSA-OAEP',
            hash: 'SHA-256'
        },
        false,
        ['decrypt']
    );
}

/**
 * Decrypt data using RSA private key
 */
export async function rsaDecrypt(
    encryptedDataBase64: string,
    privateKey: CryptoKey
): Promise<ArrayBuffer> {
    const encryptedData = base64ToArrayBuffer(encryptedDataBase64);

    return await crypto.subtle.decrypt(
        {
            name: 'RSA-OAEP'
        },
        privateKey,
        encryptedData
    );
}

/**
 * Decrypt data using AES-GCM
 */
export async function aesDecrypt(
    encryptedDataBase64: string,
    keyHex: string,
    ivBase64: string,
    authTagBase64: string
): Promise<ArrayBuffer> {
    // Convert hex key to ArrayBuffer
    const keyData = new Uint8Array(32);
    for (let i = 0; i < 32; i++) {
        keyData[i] = parseInt(keyHex.substr(i * 2, 2), 16);
    }

    const key = await crypto.subtle.importKey(
        'raw',
        keyData,
        { name: 'AES-GCM' },
        false,
        ['decrypt']
    );

    const encryptedData = base64ToArrayBuffer(encryptedDataBase64);
    const iv = base64ToArrayBuffer(ivBase64);
    const authTag = base64ToArrayBuffer(authTagBase64);

    // Combine encrypted data with auth tag
    const combined = new Uint8Array(encryptedData.byteLength + authTag.byteLength);
    combined.set(new Uint8Array(encryptedData), 0);
    combined.set(new Uint8Array(authTag), encryptedData.byteLength);

    return await crypto.subtle.decrypt(
        {
            name: 'AES-GCM',
            iv: iv,
            tagLength: 128
        },
        key,
        combined
    );
}

/**
 * Full document decryption workflow
 */
function arrayBufferToHex(buffer: ArrayBuffer): string {
    return [...new Uint8Array(buffer)]
        .map(b => b.toString(16).padStart(2, "0"))
        .join("");
}

export async function decryptDocument(
    encryptedContent: string,
    encryptedFileKey: string,
    iv: string,
    authTag: string,
    privateKeyPem: string
): Promise<Blob> {
    //Import RSA private key
    const rsaPrivateKey = await importRsaPrivateKey(privateKeyPem);

    // Decrypt AES key using RSA private key
    const aesKeyBuffer = await rsaDecrypt(encryptedFileKey, rsaPrivateKey);
    const aesKeyHex = arrayBufferToHex(aesKeyBuffer);

    // Decrypt file content using AES key
    const decryptedContent = await aesDecrypt(
        encryptedContent,
        aesKeyHex,
        iv,
        authTag
    );

    return new Blob([decryptedContent]);
}

async function getEncryptionKey(password: string): Promise<CryptoKey> {
    const encoder = new TextEncoder();
    const passwordData = encoder.encode(password);
    const hash = await crypto.subtle.digest('SHA-256', passwordData);

    return await crypto.subtle.importKey(
        'raw',
        hash,
        { name: 'AES-GCM' },
        false,
        ['decrypt']
    );
}