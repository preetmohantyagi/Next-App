import { useCallback, useEffect, useRef, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { ProductDetailsModal } from "./src/components/ProductDetailsModal.js";
import { TabBar } from "./src/components/TabBar.js";
import { colors } from "./src/constants/theme.js";
import { AuthScreen } from "./src/screens/AuthScreen.js";
import { CartScreen } from "./src/screens/CartScreen.js";
import { ChatScreen } from "./src/screens/ChatScreen.js";
import { HomeScreen } from "./src/screens/HomeScreen.js";
import { ProductsScreen } from "./src/screens/ProductsScreen.js";
import {
  addCartItem,
  getCartSummary,
  getCurrentUser,
  login,
  logout,
  register,
} from "./src/services/shop-api.js";

export default function App() {
  const [user, setUser] = useState(null);
  const [screen, setScreen] = useState("home");
  const [authError, setAuthError] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const [isAuthBusy, setIsAuthBusy] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [cartCount, setCartCount] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [addingProductId, setAddingProductId] = useState(null);
  const [returnTo, setReturnTo] = useState("products");
  const screenRef = useRef(screen);
  screenRef.current = screen;

  const handleUnauthorized = useCallback(() => {
    setReturnTo(screenRef.current === "login" || screenRef.current === "register"
      ? "products"
      : screenRef.current);
    setUser(null);
    setCartCount(null);
    setAuthError("Your session has expired. Please log in again.");
    setAuthNotice("");
    setScreen("login");
  }, []);

  const refreshCartCount = useCallback(async () => {
    if (!user) {
      setCartCount(null);
      return;
    }
    try {
      const summary = await getCartSummary();
      setCartCount(summary.itemCount);
    } catch (error) {
      if (error.status === 401) {
        handleUnauthorized();
      } else {
        setCartCount(null);
      }
    }
  }, [handleUnauthorized, user]);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser);
        }
      })
      .catch((error) => {
        if (active && error.status !== 401) {
          setAuthError(error.message);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (user) {
      refreshCartCount();
    }
  }, [refreshCartCount, user]);

  const navigate = useCallback(
    (destination) => {
      if ((destination === "chat" || destination === "cart") && !user) {
        setReturnTo(destination);
        setAuthError("");
        setAuthNotice("");
        setScreen("login");
        return;
      }
      setScreen(destination);
    },
    [user],
  );

  const handleAddProduct = useCallback(
    async (product) => {
      if (!user) {
        setSelectedProduct(null);
        setReturnTo(screen === "chat" ? "chat" : "products");
        setAuthError("");
        setAuthNotice("");
        setScreen("login");
        return false;
      }
      setAddingProductId(product.id);
      try {
        await addCartItem(product.id);
        await refreshCartCount();
        return true;
      } catch (error) {
        if (error.status === 401) {
          handleUnauthorized();
        }
        throw error;
      } finally {
        setAddingProductId(null);
      }
    },
    [handleUnauthorized, refreshCartCount, screen, user],
  );

  async function submitAuth(values) {
    if (values.error) {
      setAuthError(values.error);
      return;
    }

    setIsAuthBusy(true);
    setAuthError("");
    setAuthNotice("");
    try {
      if (screen === "register") {
        await register(values);
        setScreen("login");
        setAuthNotice("Account created. Log in to continue.");
        return;
      }

      await login(values);
      const verifiedUser = await getCurrentUser();
      setUser(verifiedUser);
      setAuthError("");
      setScreen(returnTo);
    } catch (error) {
      if (error.status === 401 && screen !== "login") {
        handleUnauthorized();
      } else {
        setAuthError(error.message);
      }
    } finally {
      setIsAuthBusy(false);
    }
  }

  async function handleLogout() {
    if (isLoggingOut) {
      return;
    }
    setIsLoggingOut(true);
    setAuthError("");
    try {
      await logout();
      setUser(null);
      setCartCount(null);
      setScreen("home");
    } catch (error) {
      setAuthError(error.message);
      if (error.status === 401) {
        handleUnauthorized();
      }
    } finally {
      setIsLoggingOut(false);
    }
  }

  function showLogin() {
    setReturnTo("products");
    setAuthError("");
    setAuthNotice("");
    setScreen("login");
  }

  function showRegister() {
    setAuthError("");
    setAuthNotice("");
    setScreen("register");
  }

  const isAuthScreen = screen === "login" || screen === "register";
  let content;
  if (screen === "login" || screen === "register") {
    content = (
      <AuthScreen
        mode={screen}
        loading={isAuthBusy}
        error={authError}
        notice={authNotice}
        onSubmit={submitAuth}
        onBack={() => setScreen("home")}
        onSwitchMode={() => {
          setAuthError("");
          setAuthNotice("");
          setScreen(screen === "login" ? "register" : "login");
        }}
      />
    );
  } else if (screen === "products") {
    content = (
      <ProductsScreen
        onDetails={setSelectedProduct}
        onAddProduct={handleAddProduct}
        onUnauthorized={handleUnauthorized}
      />
    );
  } else if (screen === "chat") {
    content = (
      <ChatScreen
        onDetails={setSelectedProduct}
        onAddProduct={handleAddProduct}
        onUnauthorized={handleUnauthorized}
      />
    );
  } else if (screen === "cart") {
    content = (
      <CartScreen
        onUnauthorized={handleUnauthorized}
        onCartCountChange={setCartCount}
      />
    );
  } else {
    content = (
      <HomeScreen
        user={user}
        authError={authError}
        onLogin={showLogin}
        onRegister={showRegister}
        onLogout={handleLogout}
        isLoggingOut={isLoggingOut}
        onNavigate={navigate}
      />
    );
  }

  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.content}>{content}</View>
        {!isAuthScreen ? (
          <SafeAreaView edges={["bottom"]} style={styles.tabSafeArea}>
            <TabBar
              activeScreen={screen}
              cartCount={cartCount}
              onSelect={navigate}
            />
          </SafeAreaView>
        ) : null}
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAdd={async (product) => {
            const added = await handleAddProduct(product);
            if (added) {
              setSelectedProduct(null);
            }
          }}
          adding={addingProductId === selectedProduct?.id}
        />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
  },
  tabSafeArea: {
    backgroundColor: colors.surface,
  },
});
