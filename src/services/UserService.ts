import bcrypt from "bcryptjs";

import token from "../token";
import { UserRepository } from "../repositories/UserRepository";

interface RegisterUserRequest {
  name: string;
  email: string;
  password: string;
}

interface LoginUserRequest {
  email: string;
  password: string;
}

export class UserService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async register({
    name,
    email,
    password,
  }: RegisterUserRequest) {
    const userAlreadyExists =
      await this.userRepository.findByEmail(email);

    if (userAlreadyExists) {
      throw new Error("Usuário já existe");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.userRepository.create({
      name,
      email,
      password: hashedPassword,
    });

    return user;
  }

  async updateProfile(userId: string, name: string, email: string) {
  if (!name || !name.trim()) {
    throw new Error("Nome é obrigatório.");
  }

  if (!email || !email.trim()) {
    throw new Error("Email é obrigatório.");
  }

  const userExists = await this.userRepository.findById(userId);

  if (!userExists) {
    throw new Error("Usuário não encontrado.");
  }

  const emailAlreadyUsed = await this.userRepository.findByEmail(email);

  if (emailAlreadyUsed && emailAlreadyUsed.id !== userId) {
    throw new Error("Este email já está em uso.");
  }

  const user = await this.userRepository.updateProfile(
    userId,
    name,
    email
  );

  return {
    message: "Perfil atualizado com sucesso.",
    user,
  };
}

async updatePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
) {
  if (!currentPassword || !newPassword) {
    throw new Error("Senha atual e nova senha são obrigatórias.");
  }

  if (newPassword.length < 6) {
    throw new Error("A nova senha deve ter pelo menos 6 caracteres.");
  }

  const user = await this.userRepository.findByIdWithPassword(
    userId
  );

  if (!user) {
    throw new Error("Usuário não encontrado.");
  }

  const passwordMatch = await bcrypt.compare(
    currentPassword,
    user.password
  );

  if (!passwordMatch) {
    throw new Error("Senha atual incorreta.");
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  const updatedUser = await this.userRepository.updatePassword(
    userId,
    hashedPassword
  );

  return {
    message: "Senha atualizada com sucesso.",
    user: updatedUser,
  };
}

  async login({
    email,
    password,
  }: LoginUserRequest) {
    const user =
      await this.userRepository.findByEmail(email);

    if (!user) {
      throw new Error("Email ou senha inválidos");
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      throw new Error("Email ou senha inválidos");
    }

    const jwtToken = token.createJwt(user.id);

    return {
      token: jwtToken,

      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
      },
    };
  }

  async profile(id_usuario: string) {
    const user =
      await this.userRepository.findById(id_usuario);

    if (!user) {
      throw new Error("Usuário não encontrado");
    }

    return user;
  }
}