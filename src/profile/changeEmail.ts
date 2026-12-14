import { UserNotFoundError } from "./errors";
import { RegistrationError } from "../registration/errors";
import { userRepository, User } from "../users/userRepository";
import { normalizeEmail, validateEmail } from "../validation/email";

export function changeEmail(userId: number, newEmail: string): User {
  const user = userRepository.findById(userId);
  if (!user) throw new UserNotFoundError(userId);

  const email = normalizeEmail(newEmail);
  const emailErrors = validateEmail(email);
  if (emailErrors.length) {
    throw new RegistrationError("INVALID_INPUT", { email: emailErrors });
  }

  // Має йти перед перевіркою зайнятості, інакше власний email вважався б зайнятим.
  if (email === user.email) return user;

  if (userRepository.findByEmail(email)) throw new RegistrationError("EMAIL_TAKEN");

  // Повертаємо те, що віддало сховище, а не прочитаний до запису об'єкт.
  return userRepository.updateEmail(userId, email)!;
}
