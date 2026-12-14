
export interface Usuario {
  id: number;
  username: string;
  email: string;
}

export interface DatosRegistro {
  username: string;
  email: string;
  password: string;
}

/** access = vida corta (15 min), se envía en cada petición. refresh = 7 días, pide accesos nuevos. */
export interface Tokens {
  access: string;
  refresh: string;
}
