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