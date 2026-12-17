/**
 * Pequeño envoltorio de localStorage con JSON y tolerancia a errores (modo privado, cuota llena,
 * navegadores que lo bloquean). Si no se puede usar, los datos se guardan en memoria mientras la
 * página está abierta, así la app sigue funcionando.
 */
const PREFIX = 'vm:'
const memory = new Map<string, string>()

function getRaw(key: string): string | null {
  try {
    return localStorage.getItem(PREFIX + key) ?? memory.get(key) ?? null
  } catch {
    return memory.get(key) ?? null
  }
}

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = getRaw(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function writeJSON(key: string, value: unknown) {
  const raw = JSON.stringify(value)
  memory.set(key, raw)
  try {
    localStorage.setItem(PREFIX + key, raw)
  } catch {
    // Sin espacio o almacenamiento bloqueado: queda en memoria.
  }
}

export function removeKey(key: string) {
  memory.delete(key)
  try {
    localStorage.removeItem(PREFIX + key)
  } catch {
    /* ignorar */
  }
}
