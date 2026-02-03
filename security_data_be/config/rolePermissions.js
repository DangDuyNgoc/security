export const ROLE_PERMISSIONS = {
  admin: [
    "USER_READ",
    "USER_LOCK",
    "USER_UPDATE_ROLE",
    "CRYPTO_ENCRYPT",
    "CRYPTO_DECRYPT",
    "CRYPTO_SIGN",
    "SYSTEM_CONFIG_UPDATE",
    "UPLOAD_GRADE_REPORT"
  ],

  teacher: [
    "USER_READ",
    "CRYPTO_ENCRYPT",
    "CRYPTO_SIGN",
    "CRYPTO_DECRYPT",
    "UPLOAD_GRADE_REPORT"
  ],
  principal: [
    "USER_READ",
    "CRYPTO_ENCRYPT",
    "CRYPTO_DECRYPT",
    "CRYPTO_SIGN",
    "UPLOAD_GRADE_REPORT"
  ],
  student: [
    "USER_READ",
  ],
  department: [
    "USER_READ",
    "CRYPTO_ENCRYPT",
    "CRYPTO_DECRYPT",
    "CRYPTO_SIGN",
  ],
  unit: [
    "USER_READ",
    "CRYPTO_ENCRYPT",
    "CRYPTO_DECRYPT",
    "CRYPTO_SIGN",
  ],
  division: [
    "USER_READ",
    "CRYPTO_ENCRYPT",
    "CRYPTO_DECRYPT",
    "CRYPTO_SIGN",
  ]
};

export const resolvePermissionsFromRoles = (roles = []) => {
  const permissionSet = new Set();

  roles.forEach(role => {
    (ROLE_PERMISSIONS[role] || []).forEach(p =>
      permissionSet.add(p)
    );
  });

  return [...permissionSet];
};
