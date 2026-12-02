export const environment = {
  production: false,
  // Vacío: las llamadas van a /api en el mismo origen y el dev server las redirige a
  // http://localhost:8080 (ver proxy.conf.json). Sirve igual en local y en Codespaces.
  apiUrl: '',
};
