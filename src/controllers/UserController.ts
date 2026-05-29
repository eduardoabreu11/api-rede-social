import { Request, Response } from "express";

import { UserService } from "../services/UserService";

export class UserController {
  async register(request: Request, response: Response) {
    try {
      const { name, email, password } = request.body;

      const userService = new UserService();

      const user = await userService.register({
        name,
        email,
        password,
      });

      return response.status(201).json(user);
    } catch (error) {
      return response.status(400).json({
        error:
          error instanceof Error
            ? error.message
            : "Erro ao criar usuário",
      });
    }
  }

  async login(request: Request, response: Response) {
    try {
      const { email, password } = request.body;

      const userService = new UserService();

      const result = await userService.login({
        email,
        password,
      });

      return response.json(result);
    } catch (error) {
      return response.status(400).json({
        error:
          error instanceof Error
            ? error.message
            : "Erro ao fazer login",
      });
    }
  }

  async profile(request: Request, response: Response) {
    try {
      const userService = new UserService();

      const user = await userService.profile(request.id_usuario);

      return response.json(user);
    } catch (error) {
      return response.status(400).json({
        error:
          error instanceof Error
            ? error.message
            : "Erro ao buscar perfil",
      });
    }
  }

  async updateProfile(request: Request, response: Response) {
    try {
      const { name, email } = request.body;

      const userService = new UserService();

      const result = await userService.updateProfile(
        request.id_usuario,
        name,
        email
      );

      return response.json(result);
    } catch (error) {
      return response.status(400).json({
        error:
          error instanceof Error
            ? error.message
            : "Erro ao atualizar perfil",
      });
    }
  }

  async updatePassword(request: Request, response: Response) {
    try {
      const { currentPassword, newPassword } = request.body;

      const userService = new UserService();

      const result = await userService.updatePassword(
        request.id_usuario,
        currentPassword,
        newPassword
      );

      return response.json(result);
    } catch (error) {
      return response.status(400).json({
        error:
          error instanceof Error
            ? error.message
            : "Erro ao atualizar senha",
      });
    }
  }
}