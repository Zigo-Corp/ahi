/** Rutas centralizadas. /:username es el perfil público y va al
 * final del árbol para no chocar con las rutas fijas ni /l/:slug. */
export const ROUTES = {
  home: '/',
  create: '/crear',
  myList: '/mi-lista',
  register: '/registro',
  login: '/ingresar',
  forgotPassword: '/recuperar',
  newPassword: '/nueva-contrasena',
  profile: '/perfil',
  explore: '/explorar',
  terms: '/terminos',
  privacy: '/privacidad',
  sharedList: '/l/:slug',
  publicProfile: '/:username',
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];

/** Nombres que nunca pueden ser username (chocarían con rutas). */
export const RESERVED_USERNAMES = [
  'crear', 'mi-lista', 'registro', 'ingresar', 'recuperar',
  'nueva-contrasena', 'perfil', 'explorar', 'l', 'admin', 'ahi',
  'ahí', 'ayuda', 'privacidad', 'terminos', 'api', 'auth',
] as const;

export function publicProfilePath(username: string): string {
  return `/${username}`;
}
