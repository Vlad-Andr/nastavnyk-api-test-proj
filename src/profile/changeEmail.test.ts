import { changeEmail } from "./changeEmail";
import { UserNotFoundError } from "./errors";
import { userRepository } from "../users/userRepository";

beforeEach(() => {
  userRepository.reset();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("changeEmail", () => {
  it("saves the new email and frees the old one", () => {
    const user = changeEmail(1, "john.new@example.com");

    expect(user).toEqual({ id: 1, email: "john.new@example.com", username: "John_Doe" });
    expect(userRepository.findById(1)?.email).toBe("john.new@example.com");
    expect(userRepository.findByEmail("john@example.com")).toBeUndefined();
  });

  it("trims and lowercases the new email", () => {
    changeEmail(1, "  John.New@Example.COM ");

    expect(userRepository.findById(1)?.email).toBe("john.new@example.com");
  });

  it("rejects an invalid email and keeps the current one", () => {
    expect(() => changeEmail(1, "not-an-email")).toThrow(
      expect.objectContaining({
        code: "INVALID_INPUT",
        fields: { email: ["must be a valid email"] },
      }),
    );
    expect(userRepository.findById(1)?.email).toBe("john@example.com");
  });

  it("rejects an email that belongs to another user", () => {
    expect(() => changeEmail(1, " Olena@Example.com ")).toThrow(
      expect.objectContaining({ code: "EMAIL_TAKEN" }),
    );
    expect(userRepository.findById(1)?.email).toBe("john@example.com");
    expect(userRepository.findById(2)?.email).toBe("olena@example.com");
  });

  it("changes nothing when the new email equals the current one", () => {
    const updateEmail = jest.spyOn(userRepository, "updateEmail");

    const user = changeEmail(1, "John@Example.com ");

    expect(user).toEqual({ id: 1, email: "john@example.com", username: "John_Doe" });
    expect(updateEmail).not.toHaveBeenCalled();
  });

  it("fails for a user that does not exist", () => {
    const updateEmail = jest.spyOn(userRepository, "updateEmail");

    expect(() => changeEmail(999, "ghost@example.com")).toThrow(UserNotFoundError);
    expect(updateEmail).not.toHaveBeenCalled();
    expect(userRepository.findByEmail("ghost@example.com")).toBeUndefined();
  });
});
