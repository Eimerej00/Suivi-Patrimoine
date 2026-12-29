import React, { useState, useEffect, useRef } from 'react';
import {
  auth,
  db,
  googleProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  doc,
  setDoc,
  updateDoc,
  getDoc,
  onSnapshot,
  User,
  ALLOWED_EMAIL
} from './lib/firebase';
import { WealthData, DEFAULT_WEALTH_DATA, StockLine } from './types';
import { LoginScreen } from './components/LoginScreen';
import { Navbar } from './components/Navbar';
import { OverviewTab } from './components/OverviewTab';
import { PortfolioTab } from './components/PortfolioTab';
import { SettingsTab } from './components/SettingsTab';
import { useTheme } from './context/ThemeContext';
import { fetchLiveQuotesBatch, fetchLiveBitcoinEur } from './utils/quotes';
import { Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';

function sanitizeStockLines(lines: StockLine[] = []): StockLine[] {
  return lines.map((line) => {
    const cleanQty = Number(line.quantity) || 0;
    const cleanPru = Number(line.purchasePrice) || 0;
    let cleanPrice = Number(line.currentPrice) || 0;
    let cleanName = line.name;

    // Fix legacy corrupted DCAM price (e.g. > 50 EUR from previous ETF confusion) or missing price
    if (line.isin === 'FR001400U5Q4') {
      if (cleanPrice <= 0 || cleanPrice >= 50) {
        cleanPrice = 6.148;
      }
      if (!cleanName || cleanName === line.isin || cleanName === 'Titre') {
        cleanName = 'Amundi PEA Monde (MSCI World) UCITS ETF (DCAM)';
      }
    }

    return {
      ...line,
      quantity: cleanQty,
      purchasePrice: cleanPru,
      currentPrice: cleanPrice,
      name: cleanName
    };
  });
}

// True when the data is still the bundled demo dataset, ignoring live prices
// and timestamps. Demo data must never be written to Firestore.
function isDefaultWealthData(data: WealthData): boolean {
  const normalize = (d: WealthData) => JSON.stringify({
    peaLines: (d.peaLines || []).map(({ currentPrice, lastUpdated, ...rest }) => rest),
    ctoLines: (d.ctoLines || []).map(({ currentPrice, lastUpdated, ...rest }) => rest),
    bitcoin: { amount: d.bitcoin?.amount, purchasePriceEur: d.bitcoin?.purchasePriceEur },
    peeLines: d.peeLines,
    livretLines: d.livretLines,
    assuranceVieLines: d.assuranceVieLines,
    realEstateLines: d.realEstateLines,
    projectionSettings: d.projectionSettings
  });
  return normalize(data) === normalize(DEFAULT_WEALTH_DATA);
}

export default function App() {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [user, setUser] = useState<User | null>(null);
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [unauthorizedEmail, setUnauthorizedEmail] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'overview' | 'portfolio' | 'settings'>('overview');
  const [wealthData, setWealthData] = useState<WealthData>(DEFAULT_WEALTH_DATA);
  const wealthDataRef = useRef<WealthData>(DEFAULT_WEALTH_DATA);
  const hasAutoRefreshedRef = useRef(false);
  // Firestore writes stay blocked until the first read has completed, so a
  // slow sign-in can never overwrite the stored document with the demo data
  // or a stale local cache held in memory.
  const [firestoreReady, setFirestoreReady] = useState(false);
  const firestoreReadyRef = useRef(false);
  const firestoreDocExistsRef = useRef(false);
  const lastFirestoreDataRef = useRef<WealthData | null>(null);
  const setFirestoreReadyBoth = (ready: boolean) => {
    firestoreReadyRef.current = ready;
    setFirestoreReady(ready);
  };
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshToast, setRefreshToast] = useState<{ message: string; time: string; warning?: boolean } | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    wealthDataRef.current = wealthData;
  }, [wealthData]);

  // Load cached data from localStorage immediately on mount
  useEffect(() => {
    try {
      const cached = localStorage.getItem('patrimoine_wealth_data');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed?.peaLines) {
          const cleanData: WealthData = {
            ...parsed,
            peaLines: sanitizeStockLines(parsed.peaLines),
            ctoLines: sanitizeStockLines(parsed.ctoLines || [])
          };
          setWealthData(cleanData);
          wealthDataRef.current = cleanData;
        }
      }
    } catch {}
  }, []);

  // Online / Offline listener
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Auth state observer with safety timeout (guarantees no white page/stuck loader)
  useEffect(() => {
    const timeoutTimer = setTimeout(() => {
      setAuthLoading(false);
    }, 2500);

    if (!auth) {
      setAuthLoading(false);
      clearTimeout(timeoutTimer);
      return;
    }

    try {
      const unsubscribe = onAuthStateChanged(
        auth,
        async (currentUser) => {
          clearTimeout(timeoutTimer);
          if (currentUser) {
            const email = currentUser.email?.toLowerCase();
            if (email === ALLOWED_EMAIL.toLowerCase()) {
              setUser(currentUser);
              setIsGuestMode(false);
              setUnauthorizedEmail(null);
              setAuthError(null);
              // Load data from Firestore
              await loadFirestoreData(currentUser.uid);
            } else {
              // Unauthorized email
              await signOut(auth);
              setUnauthorizedEmail(currentUser.email);
              setUser(null);
            }
          } else {
            setUser(null);
          }
          setAuthLoading(false);
        },
        (error) => {
          console.warn('Auth state error:', error);
          clearTimeout(timeoutTimer);
          setAuthLoading(false);
        }
      );

      return () => {
        clearTimeout(timeoutTimer);
        unsubscribe();
      };
    } catch (e) {
      console.warn('Error setting up auth observer:', e);
      clearTimeout(timeoutTimer);
      setAuthLoading(false);
    }
  }, []);

  // Load Firestore data. Writes remain blocked until this first read has
  // completed; a missing document is never seeded with demo or cache data.
  const loadFirestoreData = async (uid: string) => {
    if (!db) return;
    setFirestoreReadyBoth(false);
    try {
      const docRef = doc(db, 'users', uid, 'wealthData', 'portfolio');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data() as WealthData;
        if (data && data.peaLines) {
          const cleanData: WealthData = {
            ...data,
            peaLines: sanitizeStockLines(data.peaLines),
            ctoLines: sanitizeStockLines(data.ctoLines || [])
          };
          setWealthData(cleanData);
          wealthDataRef.current = cleanData;
          lastFirestoreDataRef.current = cleanData;
          firestoreDocExistsRef.current = true;
          try {
            localStorage.setItem('patrimoine_wealth_data', JSON.stringify(cleanData));
          } catch {}
          setFirestoreReadyBoth(true);
        } else {
          // Unexpected document shape: keep writes blocked rather than
          // overwriting data we could not read.
          console.error('Firestore portfolio document has an unexpected shape; writes stay blocked.');
          return;
        }
      } else {
        // No document yet: do not create one from demo or cache data. The
        // first explicit edit will create it.
        firestoreDocExistsRef.current = false;
        lastFirestoreDataRef.current = null;
        setFirestoreReadyBoth(true);
      }

      // Real-time Firestore listener
      onSnapshot(docRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data() as WealthData;
          if (data && data.peaLines) {
            setWealthData(data);
            wealthDataRef.current = data;
            lastFirestoreDataRef.current = data;
            firestoreDocExistsRef.current = true;
            try {
              localStorage.setItem('patrimoine_wealth_data', JSON.stringify(data));
            } catch {}
          }
        }
      }, (err) => {
        console.error('Firestore listener error; writes stay blocked:', err);
        setFirestoreReadyBoth(false);
      });
    } catch (err: any) {
      console.error('Error loading Firestore data; writes stay blocked:', err);
      setFirestoreReadyBoth(false);
    }
  };

  // Save wealth data to Firestore & localStorage. Firestore writes are
  // blocked until the first read completed, and the previous document is
  // snapshotted to a history document before any full overwrite.
  const handleDataChange = async (newData: WealthData) => {
    setWealthData(newData);
    wealthDataRef.current = newData;
    try {
      localStorage.setItem('patrimoine_wealth_data', JSON.stringify(newData));
    } catch {}

    if (user && db) {
      if (!firestoreReadyRef.current) {
        console.warn('Firestore not loaded yet; cloud save skipped to avoid overwriting stored data.');
        return;
      }
      try {
        const docRef = doc(db, 'users', user.uid, 'wealthData', 'portfolio');
        const previous = lastFirestoreDataRef.current;
        if (firestoreDocExistsRef.current && previous) {
          const stripTimestamp = (d: WealthData) => {
            const { lastModified, ...rest } = d;
            return JSON.stringify(rest);
          };
          if (stripTimestamp(previous) !== stripTimestamp(newData)) {
            const historyRef = doc(db, 'users', user.uid, 'wealthData', `history-${Date.now()}`);
            await setDoc(historyRef, { savedAt: Date.now(), data: previous });
          }
        }
        const toSave = { ...newData, lastModified: Date.now() };
        await setDoc(docRef, toSave);
        lastFirestoreDataRef.current = toSave;
        firestoreDocExistsRef.current = true;
      } catch (err) {
        console.error('Error saving to Firestore:', err);
      }
    }
  };

  // Google Sign-In with friendly error handling for GitHub Pages
  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const email = result.user.email?.toLowerCase();
      if (email === ALLOWED_EMAIL.toLowerCase()) {
        setUser(result.user);
        setIsGuestMode(false);
        setUnauthorizedEmail(null);
      } else {
        await signOut(auth);
        setUnauthorizedEmail(result.user.email);
        setUser(null);
      }
    } catch (err: any) {
      console.error('Sign-in error:', err);
      if (err.code === 'auth/unauthorized-domain') {
        setAuthError(
          `Le domaine actuel (${window.location.hostname}) n'est pas autorisé dans votre console Firebase. Pour activer la connexion Google ici, ajoutez "${window.location.hostname}" dans Firebase > Authentication > Settings > Authorized domains. Vous pouvez utiliser le mode local ci-dessous en attendant.`
        );
      } else if (err.code === 'auth/popup-closed-by-user') {
        // User just closed popup
      } else {
        setAuthError(err.message || 'Erreur lors de la tentative de connexion avec Google.');
      }
    }
  };

  const handleSignOut = async () => {
    if (auth) {
      try {
        await signOut(auth);
      } catch {}
    }
    setUser(null);
    setIsGuestMode(false);
    setFirestoreReadyBoth(false);
    firestoreDocExistsRef.current = false;
    lastFirestoreDataRef.current = null;
  };

  // Refresh live prices (Euronext Paris XPAR, ISINs, CTO & Bitcoin)
  const handleRefreshPrices = async (silent = false) => {
    // Never refresh (and therefore never write) from data held in memory
    // before the first Firestore read has completed.
    if (user && !firestoreReadyRef.current) return;
    setIsRefreshing(true);

    try {
      const currentData = wealthDataRef.current;
      const allLines = [...(currentData.peaLines || []), ...(currentData.ctoLines || [])];

      const [quotesMap, btcQuote] = await Promise.all([
        fetchLiveQuotesBatch(allLines),
        fetchLiveBitcoinEur()
      ]);

      let liveStocksCount = 0;
      let fallbackStocksCount = 0;
      let quotesAsOf: string | null = null;
      const now = Date.now();

      // Merge quotes onto the most recent data: the Firestore listener may
      // have replaced the in-memory data while quotes were loading, and
      // that newer data must win over the snapshot captured at the start.
      const baseData = wealthDataRef.current;

      const updateLines = (lines: StockLine[]) =>
        lines.map((item) => {
          const resolved = quotesMap.get(item.id);
          if (resolved && resolved.priceEur > 0) {
            if (resolved.source === 'live') {
              liveStocksCount++;
              if (resolved.asOf && (!quotesAsOf || resolved.asOf > quotesAsOf)) {
                quotesAsOf = resolved.asOf;
              }
              return {
                ...item,
                currentPrice: resolved.priceEur,
                lastUpdated: now
              };
            }
            // Catalog fallback prices are stale by construction: never let
            // one overwrite a real price already on the line.
            if (!(item.currentPrice > 0)) {
              fallbackStocksCount++;
              return {
                ...item,
                currentPrice: resolved.priceEur,
                lastUpdated: now
              };
            }
          }
          return item;
        });

      const updatedPea = updateLines(baseData.peaLines || []);
      const updatedCto = updateLines(baseData.ctoLines || []);
      const btcLive = !!(btcQuote?.live && btcQuote.price > 0);
      const newBtcPrice = btcLive ? btcQuote.price : baseData.bitcoin.currentPriceEur;

      const newData: WealthData = {
        ...baseData,
        bitcoin: {
          ...baseData.bitcoin,
          currentPriceEur: Math.round(newBtcPrice * 100) / 100
        },
        peaLines: updatedPea,
        ctoLines: updatedCto,
        lastModified: now
      };

      setWealthData(newData);
      wealthDataRef.current = newData;
      try {
        localStorage.setItem('patrimoine_wealth_data', JSON.stringify(newData));
      } catch {}

      // Price-only update: never rewrite the whole document from a refresh,
      // never write demo data or create a missing document, and only write
      // when at least one live quote was actually obtained.
      if (user && db && firestoreReadyRef.current && firestoreDocExistsRef.current && !isDefaultWealthData(baseData) && (liveStocksCount > 0 || btcLive)) {
        try {
          const docRef = doc(db, 'users', user.uid, 'wealthData', 'portfolio');
          await updateDoc(docRef, {
            peaLines: updatedPea,
            ctoLines: updatedCto,
            bitcoin: newData.bitcoin,
            lastModified: now
          });
          lastFirestoreDataRef.current = newData;
        } catch (err) {
          console.error('Error updating prices in Firestore:', err);
        }
      }

      if (!silent) {
        const timeStr = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const totalLines = updatedPea.length + updatedCto.length;
        const hasWarning = totalLines > 0 && liveStocksCount === 0;

        const asOfLabel = quotesAsOf
          ? new Date(quotesAsOf).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
          : null;
        setRefreshToast({
          message: hasWarning
            ? `Cours indisponibles : prix existants conservés`
            : `Cours ${asOfLabel ? `de clôture au ${asOfLabel}` : 'à jour'} (${liveStocksCount}/${totalLines} titres Euronext/CTO, BTC ${btcQuote?.live ? 'live' : 'cache'})`,
          time: timeStr,
          warning: hasWarning
        });

        setTimeout(() => {
          setRefreshToast(null);
        }, 4500);
      }
    } catch (err) {
      console.error('Error refreshing prices:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Automatically fetch live prices once after initial auth/data load when online
  useEffect(() => {
    if (!authLoading && (isGuestMode || (user && firestoreReady)) && navigator.onLine && !hasAutoRefreshedRef.current) {
      hasAutoRefreshedRef.current = true;
      handleRefreshPrices(true);
    }
  }, [authLoading, user, isGuestMode, firestoreReady]);

  // Projection update handler
  const handleUpdateProjection = (years: number, annualReturnRate: number, monthlyInvestment: number) => {
    const newData: WealthData = {
      ...wealthData,
      projectionSettings: { years, annualReturnRate, monthlyInvestment }
    };
    handleDataChange(newData);
  };

  // Reset to default
  const handleResetDefault = () => {
    handleDataChange(DEFAULT_WEALTH_DATA);
  };

  // Loading state with theme styling
  if (authLoading) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center transition-colors ${
        isLight ? 'bg-slate-50 text-slate-800' : 'bg-slate-950 text-slate-100'
      }`}>
        <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-4" />
        <p className={`text-sm font-medium ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
          Chargement de votre patrimoine...
        </p>
      </div>
    );
  }

  // Not signed in and not in guest/local mode
  if (!user && !isGuestMode) {
    return (
      <LoginScreen
        onGoogleSignIn={handleGoogleSignIn}
        onContinueOffline={() => setIsGuestMode(true)}
        unauthorizedEmail={unauthorizedEmail}
        authError={authError}
        onClearUnauthorized={() => {
          setUnauthorizedEmail(null);
          setAuthError(null);
        }}
      />
    );
  }

  return (
    <div className={`min-h-screen flex flex-col selection:bg-blue-600 selection:text-white transition-colors relative ${
      isLight ? 'bg-slate-50 text-slate-900' : 'bg-slate-950 text-slate-100'
    }`}>
      {/* Toast Notification for Price Updates */}
      {refreshToast && (
        <div className="fixed top-20 right-6 z-50 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-xl ${
            refreshToast.warning
              ? (isLight ? 'bg-white border-amber-200 text-amber-950 shadow-amber-900/10' : 'bg-slate-900 border-amber-500/30 text-amber-300 shadow-black/50')
              : (isLight ? 'bg-white border-emerald-200 text-emerald-950 shadow-emerald-900/10' : 'bg-slate-900 border-emerald-500/30 text-emerald-300 shadow-black/50')
          }`}>
            {refreshToast.warning
              ? <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
              : <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            }
            <div className="text-xs">
              <p className={`font-bold ${refreshToast.warning ? 'text-amber-800 dark:text-amber-300' : 'text-emerald-800 dark:text-emerald-300'}`}>
                {refreshToast.message}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Dernière vérification à {refreshToast.time}</p>
            </div>
          </div>
        </div>
      )}

      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onSignOut={handleSignOut}
        onRefreshPrices={() => handleRefreshPrices(false)}
        isRefreshing={isRefreshing}
        isOnline={isOnline}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <OverviewTab
            data={wealthData}
            onUpdateProjection={handleUpdateProjection}
          />
        )}
        {activeTab === 'portfolio' && (
          <PortfolioTab
            data={wealthData}
            onDataChange={handleDataChange}
            onRefreshPrices={() => handleRefreshPrices(false)}
            isRefreshing={isRefreshing}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsTab
            data={wealthData}
            onDataChange={handleDataChange}
            onResetDefault={handleResetDefault}
            user={user}
          />
        )}
      </main>
    </div>
  );
}
