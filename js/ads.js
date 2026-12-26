// AdMob reklam modülü (@capacitor-community/admob).
// - Uygulamada (Capacitor): gerçek geçiş / ödüllü / ödüllü geçiş reklamları.
// Tüm kimlikler config.js -> AD_CONFIG içinde tek merkezde.

import { AD_CONFIG } from './config.js';
import { platform } from './platform.js';

const simulated = !platform.isNativeApp() || AD_CONFIG.isTestMode;
const KINDS = {
  interstitial: {
    prepare: 'prepareInterstitial',
    dismissed: 'interstitialAdDismissed',
    show: 'showInterstitial',
    idKey: 'interstitialId',
    rewarded: false,
  },
  rewarded: {
    prepare: 'prepareRewardVideoAd',
    dismissed: 'onRewardedVideoAdDismissed',
    show: 'showRewardVideoAd',
    idKey: 'rewardedId',
    rewarded: true,
  },
  rewardedInterstitial: {
    prepare: 'prepareRewardInterstitialAd',
    dismissed: 'onRewardedInterstitialAdDismissed',
    show: 'showRewardInterstitialAd',
    idKey: 'rewardedInterstitialId',
    rewarded: true,
  },
};

class AdsManager {
  constructor() {
    this.initialized = false;
    this.ready = {
      interstitial: false,
      rewarded: false,
      rewardedInterstitial: false,
    };
    this.busy = false;
    this.lastInterstitialAt = 0;
    this.lastRewardAt = 0;
    this.audio = null;
  }

  _plugin() {
    return (
      (window.Capacitor &&
        window.Capacitor.Plugins &&
        window.Capacitor.Plugins.AdMob) ||
      (window.capacitorAdMob && window.capacitorAdMob.AdMob) ||
      (window.capacitorStripe && window.capacitorStripe.AdMob) || // eklentinin IIFE paketi bu adı kullanıyor
      null
    );
  }

  async init(audio) {
    if (this.initialized) return;
    this.initialized = true;
    this.audio = audio || null;
    this.lastInterstitialAt = performance.now(); // açılışta hemen geçiş reklamı çıkmasın
    if (simulated) return;
    const AdMob = this._plugin();
    if (!AdMob || !AD_CONFIG.appId) return;
    try {
      await AdMob.initialize({
        maxAdContentRating: AD_CONFIG.maxAdContentRating,
        initializeForTesting: AD_CONFIG.isTestMode,
      });
      let info = await AdMob.requestConsentInfo();
      if (info.isConsentFormAvailable && info.status === 'REQUIRED')
        info = await AdMob.showConsentForm();
      this.allowed = info.canRequestAds;
      if (!this.allowed) return;
      Object.keys(KINDS).forEach((k) => this._prepare(k));
    } catch (err) {
      console.warn('[ads] AdMob başlatılamadı:', err);
    }
  }

  async _prepare(kind) {
    const AdMob = this._plugin();
    if (!AdMob || !AD_CONFIG.appId) return;
    const k = KINDS[kind];
    try {
      await AdMob[k.prepare]({
        adId: AD_CONFIG[k.idKey],
        isTesting: AD_CONFIG.isTestMode,
      });
      this.ready[kind] = true;
    } catch (_) {
      this.ready[kind] = false;
    }
  }

  _muteGame(on) {
    const ctx = this.audio && this.audio.ctx;
    if (!ctx) return;
    try {
      on ? ctx.suspend() : ctx.resume();
    } catch (_) {}
  }

  async _show(kind) {
    if (this.busy || (!simulated && !this.allowed)) return false;
    this.busy = true;
    this._muteGame(true);
    const k = KINDS[kind];
    let ok = false;
    try {
      if (simulated) {
        ok = k.rewarded;
      } else {
        const AdMob = this._plugin();
        if (AdMob) {
          if (!this.ready[kind]) await this._prepare(kind);
          if (this.ready[kind]) {
            // Dismissal can arrive without a reward if the user closes early.
            let close,
              earned = false;
            const closed = new Promise((resolve) => (close = resolve));
            const listeners = [];
            try {
              listeners.push(
                await AdMob.addListener(k.dismissed, () => close(true)),
              );
              listeners.push(
                await AdMob.addListener(
                  k.dismissed.replace('Dismissed', 'FailedToShow'),
                  () => close(false),
                ),
              );
              if (k.rewarded)
                listeners.push(
                  await AdMob.addListener(
                    k.dismissed.replace('Dismissed', 'Reward'),
                    () => {
                      earned = true;
                    },
                  ),
                );
              const result = AdMob[k.show]()
                .then((reward) => {
                  earned ||= Boolean(reward?.amount > 0);
                })
                .catch(() => close(false));
              if (await closed) {
                if (k.rewarded)
                  await Promise.race([
                    result,
                    new Promise((r) => setTimeout(r, 600)),
                  ]);
                ok = !k.rewarded || earned;
              }
            } finally {
              for (const handle of listeners) await handle.remove();
            }
          }
        }
      }
    } catch (_) {
      ok = false; // kapatıldı / gösterilemedi -> ödül yok
    } finally {
      this.ready[kind] = false;
      if (!simulated) this._prepare(kind);
      this._muteGame(false);
      this.busy = false;
    }
    if (ok && k.rewarded) this.lastRewardAt = performance.now();
    return ok;
  }

  /** Bölüm sonu geçiş reklamı (bekleme süresine uyar). Gösterildiyse true. */
  async maybeInterstitial() {
    const now = performance.now();
    if (now - this.lastInterstitialAt < AD_CONFIG.interstitialCooldown * 1000)
      return false;
    if (
      this.lastRewardAt &&
      now - this.lastRewardAt < AD_CONFIG.afterRewardQuiet * 1000
    )
      return false;
    const shown = await this._show('interstitial');
    if (shown) this.lastInterstitialAt = performance.now();
    return shown;
  }

  /** Uzun ödüllü reklam. Ödül kazanıldıysa true. */
  showRewarded() {
    return this._show('rewarded');
  }

  /** Kısa ödüllü geçiş reklamı. Ödül kazanıldıysa true. */
  showRewardedInterstitial() {
    return this._show('rewardedInterstitial');
  }
}

export const ads = new AdsManager();
