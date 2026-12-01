import { z } from 'zod';

const email = z.string().trim().min(1, 'Informe o e-mail.').email('Digite um e-mail válido.');
const password = z.string().min(6, 'A senha deve ter pelo menos 6 caracteres.');

export const loginSchema = z.object({ email, password });

export const registerSchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(3, 'O nome deve ter pelo menos 3 caracteres.')
      .max(20, 'O nome deve ter no máximo 20 caracteres.')
      .regex(/^[\p{L}\p{N} _-]+$/u, 'Use apenas letras, números, espaço, _ ou -.'),
    email,
    password,
    confirm: z.string().min(1, 'Confirme a senha.'),
  })
  .refine((d) => d.password === d.confirm, { message: 'As senhas não conferem.', path: ['confirm'] });
