// Anuncios con recompensa ("mira un anuncio y llévate una pista").
// Hoy no hay ningún anuncio de verdad: se activarán al publicar en CrazyGames o
// Poki, que cargan su propio SDK en la página. Para probar el flujo sin ellos,
// abre el juego con ?anuncios=prueba (simula un anuncio de 3 segundos).

type Provider = { name: string; rewarded: () => Promise<boolean> };

interface CrazySDK {
  ad: { requestAd: (type: 'rewarded', cb: { adFinished: () => void; adError: () => void; adStarted?: () => void }) => void };
}
interface PokiSDK {
  rewardedBreak: () => Promise<boolean>;
}

function detect(): Provider | null {
  const w = window as unknown as { CrazyGames?: { SDK?: CrazySDK }; PokiSDK?: PokiSDK };
  const crazy = w.CrazyGames?.SDK;
  if (crazy) {
    return {
      name: 'crazygames',
      rewarded: () => new Promise((res) => crazy.ad.requestAd('rewarded', { adFinished: () => res(true), adError: () => res(false) })),
    };
  }
  if (w.PokiSDK) {
    const poki = w.PokiSDK;
    return { name: 'poki', rewarded: () => poki.rewardedBreak().catch(() => false) };
  }
  if (new URLSearchParams(location.search).get('anuncios') === 'prueba') {
    return { name: 'prueba', rewarded: () => new Promise((res) => setTimeout(() => res(true), 3000)) };
  }
  return null;
}

export const ads = {
  /** ¿Hay anuncios con recompensa disponibles en esta plataforma? */
  available(): boolean {
    return detect() !== null;
  },
  isTest(): boolean {
    return detect()?.name === 'prueba';
  },
  /** Muestra un anuncio; devuelve true si se ha visto entero (y toca dar el premio). */
  async rewarded(): Promise<boolean> {
    const p = detect();
    if (!p) return false;
    try {
      return await p.rewarded();
    } catch {
      return false;
    }
  },
};
