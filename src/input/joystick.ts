export interface JoystickVector {
  x: number;
  y: number;
}

/**
 * Wandelt den Versatz des Daumens (Pixel) in eine Achse um.
 * Innerhalb der Totzone: 0. Darüber linear bis 1 am Rand; Länge wird auf 1 begrenzt.
 */
export function joystickVector(dx: number, dy: number, radius: number, deadzone = 0.15): JoystickVector {
  if (radius <= 0) return { x: 0, y: 0 };
  const len = Math.hypot(dx, dy);
  const norm = len / radius;
  if (norm <= deadzone) return { x: 0, y: 0 };
  const scaled = Math.min(1, (norm - deadzone) / (1 - deadzone));
  return { x: (dx / len) * scaled, y: (dy / len) * scaled };
}

/**
 * Fahrzeuglenkung aus dem horizontalen Versatz allein (-1…1): eigene Totzone und proportionale Skalierung.
 * Der vertikale Versatz geht bewusst nicht ein.
 */
export function joystickSteer(dx: number, radius: number, deadzone = 0.15): number {
  if (radius <= 0) return 0;
  const norm = Math.abs(dx) / radius;
  if (norm <= deadzone) return 0;
  return Math.sign(dx) * Math.min(1, (norm - deadzone) / (1 - deadzone));
}

/** Begrenzt die Anzeige des Joystick-Knopfs auf den Radius. */
export function clampToRadius(dx: number, dy: number, radius: number): JoystickVector {
  const len = Math.hypot(dx, dy);
  if (len <= radius || len === 0) return { x: dx, y: dy };
  return { x: (dx / len) * radius, y: (dy / len) * radius };
}
