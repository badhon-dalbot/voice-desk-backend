
import {
  hashPassword,
  comparePassword,
} from "./password.util.js";

import {
  generateAccessToken,
  verifyAccessToken,
} from "./jwt.util.js";

const testPassword = "TestPassword123";

try {
  // Test password hashing
  const passwordHash = await hashPassword(testPassword);

  console.log(
    "Password hashing:",
    typeof passwordHash === "string" && passwordHash !== testPassword
      ? "PASSED"
      : "FAILED"
  );

  // Test correct password
  const correctPassword = await comparePassword(
    testPassword,
    passwordHash
  );

  console.log(
    "Correct password comparison:",
    correctPassword ? "PASSED" : "FAILED"
  );

  // Test incorrect password
  const incorrectPassword = await comparePassword(
    "WrongPassword123",
    passwordHash
  );

  console.log(
    "Incorrect password comparison:",
    !incorrectPassword ? "PASSED" : "FAILED"
  );

  // Test JWT generation
  const testUser = {
    userId: 1n,
    role: {
      roleName: "CITIZEN",
    },
  };

  const token = generateAccessToken(testUser);

  console.log(
    "JWT generation:",
    typeof token === "string" ? "PASSED" : "FAILED"
  );

  // Test JWT verification
  const decodedToken = verifyAccessToken(token);

  console.log(
    "JWT verification:",
    decodedToken.sub === "1" &&
      decodedToken.role === "CITIZEN"
      ? "PASSED"
      : "FAILED"
  );
} catch (error) {
  console.error("Authentication utility test failed:", error.message);
  process.exitCode = 1;
}
