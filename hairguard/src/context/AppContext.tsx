import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { DEFAULT_PRODUCTS } from '../data/catalog';
import type {
  CartItem,
  FeedbackEntry,
  HelmetFit,
  HelmetSize,
  Inquiry,
  Order,
  OrderStatus,
  PageRoute,
  Product,
  UserPrivateProfile,
} from '../types';

interface AppContextValue {
  route: PageRoute;
  navigate: (route: PageRoute) => void;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  products: Product[];
  productsLoading: boolean;
  orders: Order[];
  feedbackList: FeedbackEntry[];
  inquiries: Inquiry[];
  privateProfile: UserPrivateProfile | null;
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  cartCount: number;
  cartTotal: number;
  addToCart: (product: Product, size: HelmetSize, fit: HelmetFit) => void;
  updateCartQuantity: (productId: string, size: HelmetSize, fit: HelmetFit, delta: number) => void;
  removeFromCart: (productId: string, size: HelmetSize, fit: HelmetFit) => void;
  clearCart: () => void;
  placePreOrder: (details: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: string;
    city: string;
    postalCode: string;
  }) => Promise<Order>;
  submitFeedback: (entry: {
    name: string;
    gender: FeedbackEntry['gender'];
    helmetComfortRating: number;
    hairComfortRating: number;
    suggestions: string;
  }) => Promise<void>;
  savePrivateProfile: (profile: {
    emergencyContactName: string;
    emergencyContactPhone: string;
    emergencyContactRelation: string;
    preferredFit?: HelmetFit;
    preferredSize?: HelmetSize;
  }) => Promise<void>;
  submitInquiry: (inquiry: {
    name: string;
    email: string;
    topic: string;
    message: string;
  }) => Promise<void>;
  updateProductAdmin: (
    productId: string,
    patch: Pick<Product, 'name' | 'price' | 'tagline' | 'description' | 'stock' | 'active' | 'features'>
  ) => Promise<void>;
  updateOrderStatusAdmin: (orderId: string, status: OrderStatus) => Promise<void>;
  cancelMyOrder: (orderId: string) => Promise<void>;
  deleteFeedbackAdmin: (feedbackId: string) => Promise<void>;
  seedCatalogIfEmpty: () => Promise<void>;
  toast: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const CART_STORAGE_KEY = 'hairguard_cart_v1';

const VALID_ROUTES: PageRoute[] = [
  'home',
  'features',
  'dashboard',
  'shop',
  'about',
  'feedback',
  'admin',
  'contact',
  'privacy',
  'terms',
  'safety',
];

function getInitialRoute(): PageRoute {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace('#', '') as PageRoute;
  return VALID_ROUTES.includes(hash) ? hash : 'home';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<PageRoute>(getInitialRoute);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [feedbackList, setFeedbackList] = useState<FeedbackEntry[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [privateProfile, setPrivateProfile] = useState<UserPrivateProfile | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') as PageRoute;
      if (VALID_ROUTES.includes(hash)) {
        setRoute(hash);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((next: PageRoute) => {
    setRoute(next);
    window.location.hash = next === 'home' ? '' : `#${next}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const isAdmin = useMemo(() => {
    if (!user) return false;
    return user.email === ADMIN_EMAIL && user.emailVerified;
  }, [user]);

  // Public products subscription
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'products'),
      (snap) => {
        const list = snap.docs.map((d) => ({ ...(d.data() as Product), id: d.id }));
        const tierOrder: Record<string, number> = { basic: 0, smart: 1, premium: 2 };
        list.sort((a, b) => (tierOrder[a.tier] ?? 9) - (tierOrder[b.tier] ?? 9));
        setFirestoreProducts(list);
        setProductsLoading(false);
      },
      (error) => {
        setProductsLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    );
    return () => unsub();
  }, []);

  // Auto-seed products when admin logs in and collection is empty
  const seedCatalogIfEmpty = useCallback(async () => {
    if (!isAdmin) return;
    for (const item of DEFAULT_PRODUCTS) {
      try {
        await setDoc(doc(db, 'products', item.id), {
          ...item,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `products/${item.id}`);
      }
    }
    showToast('Default launch catalog synced to database.');
  }, [isAdmin, showToast]);

  useEffect(() => {
    if (!productsLoading && firestoreProducts.length === 0 && isAdmin) {
      void seedCatalogIfEmpty();
    }
  }, [productsLoading, firestoreProducts.length, isAdmin, seedCatalogIfEmpty]);

  const products = useMemo(() => {
    return firestoreProducts.length > 0 ? firestoreProducts : DEFAULT_PRODUCTS;
  }, [firestoreProducts]);

  // Public feedback subscription
  useEffect(() => {
    const q = query(collection(db, 'feedback'), orderBy('createdAt', 'desc'), limit(40));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          ...(d.data() as FeedbackEntry),
          id: d.id,
        }));
        setFeedbackList(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'feedback');
      }
    );
    return () => unsub();
  }, []);

  // Auth-gated orders subscription
  useEffect(() => {
    if (!authReady || !user) {
      setOrders([]);
      return;
    }

    const q = isAdmin
      ? query(collection(db, 'orders'), limit(100))
      : query(collection(db, 'orders'), where('userId', '==', user.uid), limit(50));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          ...(d.data() as Order),
          id: d.id,
        }));
        list.sort((a, b) => {
          const ta = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
          const tb = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
          return tb - ta;
        });
        setOrders(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );
    return () => unsub();
  }, [authReady, user, isAdmin]);

  // Auth-gated inquiries (admin or own)
  useEffect(() => {
    if (!authReady || !user) {
      setInquiries([]);
      return;
    }

    const q = isAdmin
      ? query(collection(db, 'inquiries'), limit(100))
      : query(collection(db, 'inquiries'), where('userId', '==', user.uid), limit(25));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({
          ...(d.data() as Inquiry),
          id: d.id,
        }));
        list.sort((a, b) => {
          const ta = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
          const tb = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
          return tb - ta;
        });
        setInquiries(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'inquiries');
      }
    );
    return () => unsub();
  }, [authReady, user, isAdmin]);

  // Private emergency profile subscription
  useEffect(() => {
    if (!authReady || !user) {
      setPrivateProfile(null);
      return;
    }

    const profileRef = doc(db, 'users', user.uid, 'private', 'profile');
    const unsub = onSnapshot(
      profileRef,
      (snap) => {
        if (snap.exists()) {
          setPrivateProfile(snap.data() as UserPrivateProfile);
        } else {
          setPrivateProfile(null);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}/private/profile`);
      }
    );
    return () => unsub();
  }, [authReady, user]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in with Google.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled.';
      showToast(msg);
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    showToast('Signed out.');
  }, [showToast]);

  const addToCart = useCallback(
    (product: Product, size: HelmetSize, fit: HelmetFit) => {
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === product.id && i.size === size && i.fit === fit
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: Math.min(10, next[idx].quantity + 1) };
          return next;
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            tier: product.tier,
            price: product.price,
            imageUrl: product.imageUrl,
            size,
            fit,
            quantity: 1,
          },
        ];
      });
      setIsCartOpen(true);
      showToast(`${product.name} (${fit === 'women' ? "Women's" : "Men's"}, ${size}) added to bag.`);
    },
    [showToast]
  );

  const updateCartQuantity = useCallback(
    (productId: string, size: HelmetSize, fit: HelmetFit, delta: number) => {
      setCart((prev) =>
        prev
          .map((item) => {
            if (item.productId === productId && item.size === size && item.fit === fit) {
              return { ...item, quantity: item.quantity + delta };
            }
            return item;
          })
          .filter((item) => item.quantity > 0)
      );
    },
    []
  );

  const removeFromCart = useCallback(
    (productId: string, size: HelmetSize, fit: HelmetFit) => {
      setCart((prev) =>
        prev.filter(
          (item) => !(item.productId === productId && item.size === size && item.fit === fit)
        )
      );
    },
    []
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const placePreOrder = useCallback(
    async (details: {
      customerName: string;
      customerEmail: string;
      customerPhone: string;
      shippingAddress: string;
      city: string;
      postalCode: string;
    }): Promise<Order> => {
      if (!user) throw new Error('Please sign in with Google before placing a pre-order reservation.');
      if (cart.length === 0) throw new Error('Your cart is empty.');

      const orderNumber = `HG-${Math.floor(100000 + Math.random() * 900000)}`;
      const sanitizedItems = cart.slice(0, 10);
      const totalAmount = sanitizedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

      const payload = {
        userId: user.uid,
        orderNumber,
        customerName: details.customerName.trim().slice(0, 100),
        customerEmail: details.customerEmail.trim().slice(0, 160),
        customerPhone: details.customerPhone.trim().slice(0, 24),
        shippingAddress: details.shippingAddress.trim().slice(0, 250),
        city: details.city.trim().slice(0, 80),
        postalCode: details.postalCode.trim().slice(0, 16),
        items: sanitizedItems,
        totalAmount,
        status: 'pending' as OrderStatus,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        const docRef = await addDoc(collection(db, 'orders'), payload);
        setCart([]);
        return {
          ...payload,
          id: docRef.id,
        };
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'orders');
      }
    },
    [user, cart]
  );

  const submitFeedback = useCallback(
    async (entry: {
      name: string;
      gender: FeedbackEntry['gender'];
      helmetComfortRating: number;
      hairComfortRating: number;
      suggestions: string;
    }) => {
      if (!user) throw new Error('Please sign in with Google to submit feedback.');
      const payload: Record<string, unknown> = {
        userId: user.uid,
        name: entry.name.trim().slice(0, 80),
        helmetComfortRating: Math.min(5, Math.max(1, Math.round(entry.helmetComfortRating))),
        hairComfortRating: Math.min(5, Math.max(1, Math.round(entry.hairComfortRating))),
        suggestions: entry.suggestions.trim().slice(0, 1000),
        createdAt: serverTimestamp(),
      };
      if (entry.gender) {
        payload.gender = entry.gender;
      }

      try {
        await addDoc(collection(db, 'feedback'), payload);
        showToast('Thank you — your comfort feedback was saved.');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'feedback');
      }
    },
    [user, showToast]
  );

  const savePrivateProfile = useCallback(
    async (profile: {
      emergencyContactName: string;
      emergencyContactPhone: string;
      emergencyContactRelation: string;
      preferredFit?: HelmetFit;
      preferredSize?: HelmetSize;
    }) => {
      if (!user) throw new Error('Sign in required to save emergency contact to your account.');
      const path = `users/${user.uid}/private/profile`;
      const payload: Record<string, unknown> = {
        userId: user.uid,
        emergencyContactName: profile.emergencyContactName.trim().slice(0, 80),
        emergencyContactPhone: profile.emergencyContactPhone.trim().slice(0, 24),
        emergencyContactRelation: profile.emergencyContactRelation.trim().slice(0, 40),
        updatedAt: serverTimestamp(),
      };
      if (profile.preferredFit) payload.preferredFit = profile.preferredFit;
      if (profile.preferredSize) payload.preferredSize = profile.preferredSize;

      try {
        await setDoc(doc(db, 'users', user.uid, 'private', 'profile'), payload, { merge: true });
        showToast('Emergency contact profile saved.');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [user, showToast]
  );

  const submitInquiry = useCallback(
    async (inquiry: { name: string; email: string; topic: string; message: string }) => {
      if (!user) throw new Error('Please sign in with Google to send a contact inquiry.');
      const payload = {
        userId: user.uid,
        name: inquiry.name.trim().slice(0, 80),
        email: inquiry.email.trim().slice(0, 160),
        topic: inquiry.topic.trim().slice(0, 60),
        message: inquiry.message.trim().slice(0, 1500),
        createdAt: serverTimestamp(),
      };
      try {
        await addDoc(collection(db, 'inquiries'), payload);
        showToast('Inquiry received. Our engineering support team will respond shortly.');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'inquiries');
      }
    },
    [user, showToast]
  );

  const updateProductAdmin = useCallback(
    async (
      productId: string,
      patch: Pick<Product, 'name' | 'price' | 'tagline' | 'description' | 'stock' | 'active' | 'features'>
    ) => {
      if (!isAdmin) throw new Error('Admin privileges required.');
      const base = products.find((p) => p.id === productId) ?? DEFAULT_PRODUCTS.find((p) => p.id === productId);
      if (!base) throw new Error('Product not found.');

      const sanitized = {
        id: base.id,
        slug: base.slug,
        name: patch.name.trim().slice(0, 80),
        tier: base.tier,
        price: Math.max(1, Math.min(500000, Number(patch.price))),
        tagline: patch.tagline.trim().slice(0, 140),
        description: patch.description.trim().slice(0, 800),
        imageUrl: base.imageUrl,
        stock: Math.max(0, Math.min(100000, Math.round(Number(patch.stock)))),
        active: Boolean(patch.active),
        features: patch.features.slice(0, 12).map((f) => f.trim().slice(0, 140)).filter(Boolean),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(doc(db, 'products', productId), sanitized);
        showToast(`${sanitized.name} updated in catalog.`);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `products/${productId}`);
      }
    },
    [isAdmin, products, showToast]
  );

  const updateOrderStatusAdmin = useCallback(
    async (orderId: string, status: OrderStatus) => {
      if (!isAdmin) throw new Error('Admin privileges required.');
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status,
          updatedAt: serverTimestamp(),
        });
        showToast(`Order status updated to ${status}.`);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    [isAdmin, showToast]
  );

  const cancelMyOrder = useCallback(
    async (orderId: string) => {
      if (!user) return;
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status: 'cancelled',
          updatedAt: serverTimestamp(),
        });
        showToast('Pre-order reservation cancelled.');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    [user, showToast]
  );

  const deleteFeedbackAdmin = useCallback(
    async (feedbackId: string) => {
      if (!isAdmin) return;
      try {
        await deleteDoc(doc(db, 'feedback', feedbackId));
        showToast('Feedback entry removed.');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `feedback/${feedbackId}`);
      }
    },
    [isAdmin, showToast]
  );

  const value: AppContextValue = {
    route,
    navigate,
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    products,
    productsLoading,
    orders,
    feedbackList,
    inquiries,
    privateProfile,
    cart,
    isCartOpen,
    setIsCartOpen,
    cartCount,
    cartTotal,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    placePreOrder,
    submitFeedback,
    savePrivateProfile,
    submitInquiry,
    updateProductAdmin,
    updateOrderStatusAdmin,
    cancelMyOrder,
    deleteFeedbackAdmin,
    seedCatalogIfEmpty,
    toast,
    showToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
