import { Image } from "expo-image"
import { Stack, useLocalSearchParams } from "expo-router"
import React, { useCallback, useEffect } from "react"
import { ActivityIndicator, ScrollView } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import styled from "styled-components/native"
import { useAppDispatch, useAppSelector } from "../../../store/hooks"
import { selectCartItemById } from "../../cart/cartSelectors"
import { addToCart, decrementQuantity, incrementQuantity } from "../../cart/cartSlice"
import { selectProductById, selectProductDetailError, selectProductDetailStatus } from "../productsSelectors"
import { fetchProductByIdRequested } from "../productsSlice"

export function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const dispatch = useAppDispatch()
  const insets = useSafeAreaInsets()

  const product = useAppSelector(selectProductById(id))
  const detailStatus = useAppSelector(selectProductDetailStatus)
  const detailError = useAppSelector(selectProductDetailError)
  const cartItem = useAppSelector(selectCartItemById(id))

  useEffect(() => {
    if (!product) {
      dispatch(fetchProductByIdRequested(id))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, dispatch])

  const handleAddToCart = useCallback(() => {
    if (product) dispatch(addToCart(product))
  }, [dispatch, product])

  const handleIncrement = useCallback(() => {
    if (product) {
      dispatch(incrementQuantity({ productId: product.id, stock: product.stock }))
    }
  }, [dispatch, product])

  const handleDecrement = useCallback(() => {
    if (product) dispatch(decrementQuantity(product.id))
  }, [dispatch, product])

  const handleRetry = useCallback(() => {
    dispatch(fetchProductByIdRequested(id))
  }, [dispatch, id])

  if (!product) {
    if (detailStatus === "error") {
      return (
        <CenteredContainer>
          <Stack.Screen options={{ title: "Product" }} />
          <StateText>Failed to load product</StateText>
          <StateSubText>{detailError}</StateSubText>
          <RetryButton onPress={handleRetry}>
            <RetryLabel>Retry</RetryLabel>
          </RetryButton>
        </CenteredContainer>
      )
    }
    if (detailStatus === "notFound") {
      return (
        <CenteredContainer>
          <Stack.Screen options={{ title: "Product" }} />
          <StateText>Product not found</StateText>
        </CenteredContainer>
      )
    }
    return (
      <CenteredContainer>
        <Stack.Screen options={{ title: "Product" }} />
        <ActivityIndicator size="large" color="#FF6B35" />
      </CenteredContainer>
    )
  }

  const outOfStock = product.stock === 0
  const lowStock = product.stock > 0 && product.stock <= 5
  const inCart = !!cartItem
  const atStockLimit = inCart && cartItem.quantity >= product.stock

  const stockColor = outOfStock ? "#D32F2F" : lowStock ? "#F57C00" : "#388E3C"
  const stockLabel = outOfStock ? "Out of stock" : lowStock ? `Only ${product.stock} left` : `In stock · ${product.stock} available`

  return (
    <Container>
      <Stack.Screen options={{ title: product.title }} />

      <ScrollView showsVerticalScrollIndicator={false} bounces>
        <HeroImage source={{ uri: product.image }} contentFit="cover" transition={200} />

        <Content>
          <CategoryBadge>
            <CategoryLabel>{product.category}</CategoryLabel>
          </CategoryBadge>

          <Title>{product.title}</Title>

          <PriceRow>
            <Price>${product.price.toFixed(2)}</Price>
            <RatingRow>
              <Star>★</Star>
              <RatingValue>{product.rating.toFixed(1)}</RatingValue>
              <ReviewCount>({product.reviewCount.toLocaleString()} reviews)</ReviewCount>
            </RatingRow>
          </PriceRow>

          <Divider />

          <StockRow>
            <StockDot $color={stockColor} />
            <StockText $color={stockColor}>{stockLabel}</StockText>
          </StockRow>

          <Divider />

          <SectionLabel>Description</SectionLabel>
          <Description>{product.description}</Description>
        </Content>

        {/* Bottom scroll padding so content isn't hidden behind the cart bar */}
        <ScrollPad height={insets.bottom + 88} />
      </ScrollView>

      <CartBar style={{ paddingBottom: insets.bottom + 12 }}>
        {inCart ? (
          <StepperRow>
            <StepperLabel>In cart: {cartItem.quantity}</StepperLabel>
            <Stepper>
              <StepBtn onPress={handleDecrement}>
                <StepBtnLabel>{cartItem.quantity <= 1 ? "✕" : "−"}</StepBtnLabel>
              </StepBtn>
              <StepCount>{cartItem.quantity}</StepCount>
              <StepBtn onPress={handleIncrement} disabled={atStockLimit}>
                <StepBtnLabel $disabled={atStockLimit}>+</StepBtnLabel>
              </StepBtn>
            </Stepper>
          </StepperRow>
        ) : (
          <AddButton onPress={handleAddToCart} disabled={outOfStock}>
            <AddLabel>{outOfStock ? "Out of Stock" : "Add to Cart"}</AddLabel>
          </AddButton>
        )}
      </CartBar>
    </Container>
  )
}

const Container = styled.View`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.background};
`

const CenteredContainer = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm}px;
  background-color: ${({ theme }) => theme.colors.background};
`

const StateText = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.lg}px;
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
`

const StateSubText = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  color: ${({ theme }) => theme.colors.text.secondary};
  text-align: center;
  padding-horizontal: ${({ theme }) => theme.spacing.xl}px;
`

const RetryButton = styled.TouchableOpacity`
  margin-top: ${({ theme }) => theme.spacing.sm}px;
  padding-vertical: ${({ theme }) => theme.spacing.sm}px;
  padding-horizontal: ${({ theme }) => theme.spacing.xl}px;
  background-color: ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.radii.md}px;
`

const RetryLabel = styled.Text`
  color: ${({ theme }) => theme.colors.text.inverse};
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
`

const HeroImage = styled(Image)`
  width: 100%;
  height: 300px;
  background-color: ${({ theme }) => theme.colors.surface};
`

const Content = styled.View`
  padding: ${({ theme }) => theme.spacing.md}px;
  gap: ${({ theme }) => theme.spacing.md}px;
`

const CategoryBadge = styled.View`
  align-self: flex-start;
  background-color: ${({ theme }) => theme.colors.primary}22;
  border-radius: ${({ theme }) => theme.radii.round}px;
  padding-vertical: ${({ theme }) => theme.spacing.xs}px;
  padding-horizontal: ${({ theme }) => theme.spacing.sm}px;
`

const CategoryLabel = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.xs}px;
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
  color: ${({ theme }) => theme.colors.primary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`

const Title = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.xl}px;
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
  line-height: 32px;
`

const PriceRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`

const Price = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.xxl}px;
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  color: ${({ theme }) => theme.colors.primary};
`

const RatingRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 3px;
`

const Star = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.md}px;
  color: #f9a825;
`

const RatingValue = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.md}px;
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
`

const ReviewCount = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  color: ${({ theme }) => theme.colors.text.secondary};
`

const Divider = styled.View`
  height: 1px;
  background-color: ${({ theme }) => theme.colors.border};
`

const StockRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm}px;
`

const StockDot = styled.View<{ $color: string }>`
  width: 8px;
  height: 8px;
  border-radius: 4px;
  background-color: ${({ $color }) => $color};
`

const StockText = styled.Text<{ $color: string }>`
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  color: ${({ $color }) => $color};
`

const SectionLabel = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
  color: ${({ theme }) => theme.colors.text.secondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`

const Description = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.md}px;
  color: ${({ theme }) => theme.colors.text.primary};
  line-height: 24px;
`

const ScrollPad = styled.View<{ height: number }>`
  height: ${({ height }) => height}px;
`

const CartBar = styled.View`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: ${({ theme }) => theme.colors.background};
  padding-top: ${({ theme }) => theme.spacing.md}px;
  padding-horizontal: ${({ theme }) => theme.spacing.md}px;
  border-top-width: 1px;
  border-top-color: ${({ theme }) => theme.colors.border};
  elevation: 8;
  shadow-color: #000;
  shadow-offset: 0px -2px;
  shadow-opacity: 0.06;
  shadow-radius: 8px;
`

const AddButton = styled.TouchableOpacity<{ disabled: boolean }>`
  background-color: ${({ theme, disabled }) => (disabled ? theme.colors.text.disabled : theme.colors.primary)};
  border-radius: ${({ theme }) => theme.radii.md}px;
  padding-vertical: ${({ theme }) => theme.spacing.md}px;
  align-items: center;
`

const AddLabel = styled.Text`
  color: ${({ theme }) => theme.colors.text.inverse};
  font-size: ${({ theme }) => theme.typography.size.md}px;
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
`

const StepperRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`

const StepperLabel = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.md}px;
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  color: ${({ theme }) => theme.colors.text.primary};
`

const Stepper = styled.View`
  flex-direction: row;
  align-items: center;
  background-color: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.md}px;
  overflow: hidden;
`

const StepBtn = styled.TouchableOpacity<{ disabled?: boolean }>`
  width: 44px;
  height: 44px;
  align-items: center;
  justify-content: center;
  opacity: ${({ disabled }) => (disabled ? 0.4 : 1)};
`

const StepBtnLabel = styled.Text<{ $disabled?: boolean }>`
  font-size: ${({ theme }) => theme.typography.size.lg}px;
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  color: ${({ theme, $disabled }) => ($disabled ? theme.colors.text.disabled : theme.colors.primary)};
`

const StepCount = styled.Text`
  min-width: 36px;
  text-align: center;
  font-size: ${({ theme }) => theme.typography.size.md}px;
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
`
