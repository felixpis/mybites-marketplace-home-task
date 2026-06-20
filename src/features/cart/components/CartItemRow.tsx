import { useAppSelector } from "@/src/store/hooks"
import { CartItem } from "@/src/types"
import { Image } from "expo-image"
import React, { useMemo } from "react"
import { styled } from "styled-components/native"
import { selectProductById } from "../../products/productsSelectors"

interface Props {
  item: CartItem
  onIncrement: (productId: string, stock: number) => void
  onDecrement: (productId: string) => void
  onRemove: (productId: string) => void
}

export const CartItemRow = React.memo(({ item, onIncrement, onDecrement, onRemove }: Props) => {
  const selectProduct = useMemo(() => selectProductById(item.productId), [item.productId])
  const product = useAppSelector(selectProduct)
  // Unknown stock → allow incrementing; the slice already capped at add-time
  const stock = product?.stock ?? Number.MAX_SAFE_INTEGER
  const atLimit = item.quantity >= stock
  const lineTotal = item.snapshot.price * item.quantity

  return (
    <ItemCard>
      <ItemImage source={{ uri: item.snapshot.image }} contentFit="cover" transition={200} />
      <ItemBody>
        <ItemTopRow>
          <ItemTitle numberOfLines={2}>{item.snapshot.title}</ItemTitle>
          <RemoveBtn onPress={() => onRemove(item.productId)} hitSlop={8}>
            <RemoveBtnLabel>✕</RemoveBtnLabel>
          </RemoveBtn>
        </ItemTopRow>
        <ItemBottomRow>
          <PriceCol>
            <UnitPrice>${item.snapshot.price.toFixed(2)}</UnitPrice>
            {item.quantity > 1 && <LineTotal>${lineTotal.toFixed(2)}</LineTotal>}
          </PriceCol>
          <Stepper>
            <StepBtn onPress={() => onDecrement(item.productId)}>
              <StepBtnLabel>{item.quantity <= 1 ? "🗑" : "−"}</StepBtnLabel>
            </StepBtn>
            <StepCount>{item.quantity}</StepCount>
            <StepBtn onPress={() => onIncrement(item.productId, stock)} disabled={atLimit}>
              <StepBtnLabel $disabled={atLimit}>+</StepBtnLabel>
            </StepBtn>
          </Stepper>
        </ItemBottomRow>
      </ItemBody>
    </ItemCard>
  )
})

CartItemRow.displayName = "CartItemRow"

const ItemCard = styled.View`
  flex-direction: row;
  background-color: ${({ theme }) => theme.colors.background};
  padding: ${({ theme }) => theme.spacing.md}px;
  gap: ${({ theme }) => theme.spacing.md}px;
`

const ItemImage = styled(Image)`
  width: 80px;
  height: 80px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background-color: ${({ theme }) => theme.colors.surface};
  flex-shrink: 0;
`

const ItemBody = styled.View`
  flex: 1;
  gap: ${({ theme }) => theme.spacing.sm}px;
  justify-content: space-between;
`

const ItemTopRow = styled.View`
  flex-direction: row;
  align-items: flex-start;
  gap: ${({ theme }) => theme.spacing.sm}px;
`

const ItemTitle = styled.Text`
  flex: 1;
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  color: ${({ theme }) => theme.colors.text.primary};
  line-height: 20px;
`

const RemoveBtn = styled.TouchableOpacity`
  padding: 4px;
`

const RemoveBtnLabel = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  color: ${({ theme }) => theme.colors.text.secondary};
`

const ItemBottomRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`

const PriceCol = styled.View`
  gap: 2px;
`

const UnitPrice = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.md}px;
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  color: ${({ theme }) => theme.colors.primary};
`

const LineTotal = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.xs}px;
  color: ${({ theme }) => theme.colors.text.secondary};
`

const Stepper = styled.View`
  flex-direction: row;
  align-items: center;
  background-color: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.md}px;
`

const StepBtn = styled.TouchableOpacity<{ disabled?: boolean }>`
  width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
  opacity: ${({ disabled }) => (disabled ? 0.35 : 1)};
`

const StepBtnLabel = styled.Text<{ $disabled?: boolean }>`
  font-size: ${({ theme }) => theme.typography.size.md}px;
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  color: ${({ theme, $disabled }) => ($disabled ? theme.colors.text.disabled : theme.colors.primary)};
`

const StepCount = styled.Text`
  min-width: 28px;
  text-align: center;
  font-size: ${({ theme }) => theme.typography.size.md}px;
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
`
