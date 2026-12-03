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

/** Begrenzt die Anzeige des Joystick-Knopfs auf den Radius. */
export function clampToRadius(dx: number, dy: number, radius: number): JoystickVector {
  const len = Math.hypot(dx, dy);
  if (len <= radius || len === 0) return { x: dx, y: dy };
  return { x: (dx / len) * radius, y: (dy / len) * radius };
}
