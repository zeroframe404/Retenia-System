/** Lo que pasó en una sesión de estudio y da derecho a Neurobits. */
export interface SessionResult {
  /** Repasos hechos en la fecha que tocaban. */
  reviewsOnTime: number;
  /** Errores anteriores que esta vez se respondieron bien. */
  errorsFixed: number;
}

/**
 * Neurobits que se ganan al terminar una sesión.
 *
 * Regla provisional: 1 por repaso en fecha y 2 por error corregido. Con los datos
 * del diseño (12 repasos y 1 error) da los +14 que muestra Figma.
 */
export function sessionNeurobits(result: SessionResult): number {
  // TODO(human): definí cuánto vale cada cosa. La línea de abajo es la regla provisional.
  return result.reviewsOnTime + result.errorsFixed * 2;
}
