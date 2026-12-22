const RANDOM_BYTES = 10;
const MAX_TIMESTAMP = 2 ** 48 - 1;
const ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

/**
 * Crea un UUIDv7 (RFC 9562): único entre dispositivos y ordenable por fecha.
 * El reloj y el azar llegan de fuera para que el resultado sea reproducible.
 */
export function createId(timestampMs: number, random: Uint8Array): string {
  if (!Number.isInteger(timestampMs) || timestampMs < 0 || timestampMs > MAX_TIMESTAMP) {
    throw new RangeError("La fecha debe ser un entero de milisegundos entre 0 y 2^48 - 1");
  }
  if (random.length !== RANDOM_BYTES) {
    throw new RangeError(`Se necesitan ${RANDOM_BYTES} bytes aleatorios`);
  }
  const time = timestampMs.toString(16).padStart(12, "0");
  const tail = Array.from(random, (byte, index) => {
    if (index === 0) return (byte & 0x0f) | 0x70;
    if (index === 2) return (byte & 0x3f) | 0x80;
    return byte;
  })
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  return [time.slice(0, 8), time.slice(8), tail.slice(0, 4), tail.slice(4, 8), tail.slice(8)].join(
    "-",
  );
}

export function isId(value: string): boolean {
  return ID_PATTERN.test(value);
}
