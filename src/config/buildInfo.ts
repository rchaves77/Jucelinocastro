export const LAST_SYSTEM_UPDATE: string =
  typeof __APP_LAST_UPDATE__ !== 'undefined'
    ? __APP_LAST_UPDATE__
    : new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Rio_Branco',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
        .format(new Date())
        .replace(', ', ' às ');

export const SYSTEM_VERSION_YEAR: string =
  typeof __APP_VERSION_YEAR__ !== 'undefined'
    ? __APP_VERSION_YEAR__
    : String(new Date().getFullYear());

export const SYSTEM_AUTHOR = 'Rômulo Chaves - @ClienteBox';
