import jwt from "jsonwebtoken";
import "dotenv/config";

import {
  Request,
  Response,
  NextFunction,
} from "express";

const secretToken = process.env.JWT_SECRET as string;

function createJwt(id_usuario: string) {
  const token = jwt.sign(
    {
      id_usuario,
    },
    secretToken,
    {
      expiresIn: "7d",
    }
  );

  return token;
}

function validateJwt(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authToken = req.headers.authorization;

  if (!authToken) {
    return res.status(401).json({
      error: "Token não informado",
    });
  }

  const [, token] = authToken.split(" ");

  jwt.verify(
    token,
    secretToken,
    (err, decoded: any) => {
      if (err) {
        return res.status(401).json({
          error: "Token inválido",
        });
      }

      req.id_usuario = decoded.id_usuario;

      next();
    }
  );
}

export default {
  createJwt,
  validateJwt,
};