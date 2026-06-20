import { Stack, useRouter } from "expo-router"
import React, { useCallback } from "react"
import { FlatList } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import styled from "styled-components/native"
import { useAppDispatch, useAppSelector } from "../../../store/hooks"
import type { CartItem } from "../../../types"
import { placeOrderRequested } from "../../order/orderSlice"
import { selectCartItemCount, selectCartItemsArray, selectCartTotal } from "../cartSelectors"
import { decrementQuantity, incrementQuantity, removeFromCart } from "../cartSlice"
import { CartItemRow } from "../components/CartItemRow"

export function CartScreen() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const insets = useSafeAreaInsets()

  const items = useAppSelector(selectCartItemsArray)
  const itemCount = useAppSelector(selectCartItemCount)
  const total = useAppSelector(selectCartTotal)

  const handleIncrement = useCallback(
    (productId: string, stock: number) => {
      dispatch(incrementQuantity({ productId, stock }))
    },
    [dispatch],
  )

  const handleDecrement = useCallback(
    (productId: string) => {
      dispatch(decrementQuantity(productId))
    },
    [dispatch],
  )

  const handleRemove = useCallback(
    (productId: string) => {
      dispatch(removeFromCart(productId))
    },
    [dispatch],
  )

  const handleCheckout = useCallback(() => {
    dispatch(placeOrderRequested())
    router.push("/order")
  }, [dispatch, router])

  const renderItem = useCallback(
    ({ item }: { item: CartItem }) => <CartItemRow item={item} onIncrement={handleIncrement} onDecrement={handleDecrement} onRemove={handleRemove} />,
    [handleIncrement, handleDecrement, handleRemove],
  )

  const keyExtractor = useCallback((item: CartItem) => item.productId, [])

  const title = itemCount === 0 ? "Cart" : `Cart · ${itemCount} ${itemCount === 1 ? "item" : "items"}`

  return (
    <Container>
      <Stack.Screen options={{ title }} />

      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={items.length === 0 ? { flex: 1 } : { paddingTop: 8, paddingBottom: insets.bottom + 100 }}
        ItemSeparatorComponent={Separator}
        ListEmptyComponent={
          <EmptyState>
            <EmptyIcon>🛒</EmptyIcon>
            <EmptyTitle>Your cart is empty</EmptyTitle>
            <EmptySubtitle>Add items from the product list to get started</EmptySubtitle>
            <BrowseButton onPress={() => router.back()}>
              <BrowseLabel>Browse Products</BrowseLabel>
            </BrowseButton>
          </EmptyState>
        }
        showsVerticalScrollIndicator={false}
      />

      {items.length > 0 && (
        <OrderFooter style={{ paddingBottom: insets.bottom + 12 }}>
          <TotalRow>
            <TotalLabel>
              Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})
            </TotalLabel>
            <TotalAmount>${total.toFixed(2)}</TotalAmount>
          </TotalRow>
          <CheckoutButton onPress={handleCheckout}>
            <CheckoutLabel>Proceed to Checkout</CheckoutLabel>
          </CheckoutButton>
        </OrderFooter>
      )}
    </Container>
  )
}

const Container = styled.View`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.surface};
`

const Separator = styled.View`
  height: 1px;
  background-color: ${({ theme }) => theme.colors.border};
`

const EmptyState = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm}px;
  padding: ${({ theme }) => theme.spacing.xl}px;
`

const EmptyIcon = styled.Text`
  font-size: 56px;
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
`

const EmptyTitle = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.lg}px;
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
`

const EmptySubtitle = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  color: ${({ theme }) => theme.colors.text.secondary};
  text-align: center;
`

const BrowseButton = styled.TouchableOpacity`
  margin-top: ${({ theme }) => theme.spacing.md}px;
  padding-vertical: ${({ theme }) => theme.spacing.sm}px;
  padding-horizontal: ${({ theme }) => theme.spacing.xl}px;
  background-color: ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.radii.md}px;
`

const BrowseLabel = styled.Text`
  color: ${({ theme }) => theme.colors.text.inverse};
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
`

const OrderFooter = styled.View`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: ${({ theme }) => theme.colors.background};
  padding-top: ${({ theme }) => theme.spacing.md}px;
  padding-horizontal: ${({ theme }) => theme.spacing.md}px;
  border-top-width: 1px;
  border-top-color: ${({ theme }) => theme.colors.border};
  gap: ${({ theme }) => theme.spacing.sm}px;
  elevation: 8;
  shadow-color: #000;
  shadow-offset: 0px -2px;
  shadow-opacity: 0.06;
  shadow-radius: 8px;
`

const TotalRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`

const TotalLabel = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  color: ${({ theme }) => theme.colors.text.secondary};
`

const TotalAmount = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.lg}px;
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
`

const CheckoutButton = styled.TouchableOpacity`
  background-color: ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.radii.md}px;
  padding-vertical: ${({ theme }) => theme.spacing.md}px;
  align-items: center;
`

const CheckoutLabel = styled.Text`
  color: ${({ theme }) => theme.colors.text.inverse};
  font-size: ${({ theme }) => theme.typography.size.md}px;
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
`
