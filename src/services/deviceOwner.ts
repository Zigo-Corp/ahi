/**
 * Recuerda en este dispositivo quién es el dueño que ya inició
 * sesión aquí. Si después la sesión está cerrada (o la app
 * instalada tiene sesión separada del navegador), su propio
 * perfil/enlace sigue sin mostrarle reservas: la sorpresa no
 * se arruina por abrir su lista sin sesión en su teléfono.
 * Invitados en otros dispositivos no tienen esta marca y sí
 * ven “Ya se encargaron” / “Yo me encargo”.
 */
const DEVICE_OWNER_KEY = 'ahi:device-owner:v1';

export interface DeviceOwner {
  username: string;
  ownerId?: string;
}

export function rememberDeviceOwner(owner: DeviceOwner): void {
  try {
    window.localStorage.setItem(
      DEVICE_OWNER_KEY,
      JSON.stringify({
        username: owner.username.toLowerCase(),
        ownerId: owner.ownerId,
      })
    );
  } catch {
    // Sin storage no se recuerda; con sesión el servidor igual
    // oculta las reservas al dueño.
  }
}

export function loadDeviceOwner(): DeviceOwner | null {
  try {
    const raw = window.localStorage.getItem(DEVICE_OWNER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DeviceOwner>;
    if (!parsed.username) return null;
    return {
      username: String(parsed.username).toLowerCase(),
      ownerId: parsed.ownerId ? String(parsed.ownerId) : undefined,
    };
  } catch {
    return null;
  }
}

/** ¿Este dispositivo ya fue del dueño de esta lista/perfil? */
export function isDeviceOwnerOf(target: {
  username?: string | null;
  ownerId?: string | null;
}): boolean {
  const device = loadDeviceOwner();
  if (!device) return false;
  if (target.ownerId && device.ownerId && target.ownerId === device.ownerId) {
    return true;
  }
  return Boolean(
    target.username &&
      target.username.toLowerCase() === device.username
  );
}
