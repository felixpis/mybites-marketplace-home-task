import { store } from "@/src/store/store"
import { theme } from "@/src/theme/theme"
import { Stack } from "expo-router"
import { Provider } from "react-redux"
import { ThemeProvider } from "styled-components/native"

export default function RootLayout() {
  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <Stack>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="product/[id]" options={{ title: "Product" }} />
          <Stack.Screen name="cart" options={{ title: "Cart" }} />
          <Stack.Screen name="order" options={{ title: "Order", headerBackVisible: false }} />
        </Stack>
      </ThemeProvider>
    </Provider>
  )
}
