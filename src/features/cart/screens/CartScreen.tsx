import { Image } from 'expo-image';
import { Stack, useRouter } from 'expo-router';
import React, { useCallback, useMemo } from 'react';
import { FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styled from 'styled-components/native';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import type { CartItem } from '../../../types';
import { selectProductById } from '../../products/productsSelectors';
import {
  selectCartItemCount,
  selectCartItemsArray,
  selectCartTotal,
} from '../cartSelectors';
import { placeOrderRequested } from '../../order/orderSlice';
import { decrementQuantity, incrementQuantity, removeFromCart } from '../cartSlice';

interface CartItemRowProps {
  item: CartItem;
  onIncrement: (productId: string, stock: number) => void;
  onDecrement: (productId: string) => void;
  onRemove: (productId: string) => void;
}

const CartItemRow = React.memo(
  ({ item, onIncrement, onDecrement, onRemove }: CartItemRowProps) => {
    const selectProduct = useMemo(
      () => selectProductById(item.productId),
      [item.productId],
    );
    const product = useAppSelector(selectProduct);
    // Unknown stock → allow incrementing; the slice already capped at add-time
    const stock = product?.stock ?? Number.MAX_SAFE_INTEGER;
    const atLimit = item.quantity >= stock;
    const lineTotal = item.snapshot.price * item.quantity;

    return (
      <ItemCard>
        <ItemImage
          source={{ uri: item.snapshot.image }}
          contentFit="cover"
          transition={200}
        />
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
              {item.quantity > 1 && (
                <LineTotal>${lineTotal.toFixed(2)}</LineTotal>
              )}
            </PriceCol>
            <Stepper>
              <StepBtn onPress={() => onDecrement(item.productId)}>
                <StepBtnLabel>{item.quantity <= 1 ? '🗑' : '−'}</StepBtnLabel>
              </StepBtn>
              <StepCount>{item.quantity}</StepCount>
              <StepBtn
                onPress={() => onIncrement(item.productId, stock)}
                disabled={atLimit}
              >
                <StepBtnLabel $disabled={atLimit}>+</StepBtnLabel>
              </StepBtn>
            </Stepper>
          </ItemBottomRow>
        </ItemBody>
      </ItemCard>
    );
  },
);

CartItemRow.displayName = 'CartItemRow';

export function CartScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const items = useAppSelector(selectCartItemsArray);
  const itemCount = useAppSelector(selectCartItemCount);
  const total = useAppSelector(selectCartTotal);

  const handleIncrement = useCallback(
    (productId: string, stock: number) => {
      dispatch(incrementQuantity({ productId, stock }));
    },
    [dispatch],
  );

  const handleDecrement = useCallback(
    (productId: string) => {
      dispatch(decrementQuantity(productId));
    },
    [dispatch],
  );

  const handleRemove = useCallback(
    (productId: string) => {
      dispatch(removeFromCart(productId));
    },
    [dispatch],
  );

  const handleCheckout = useCallback(() => {
    dispatch(placeOrderRequested());
    router.push('/order');
  }, [dispatch, router]);

  const renderItem = useCallback(
    ({ item }: { item: CartItem }) => (
      <CartItemRow
        item={item}
        onIncrement={handleIncrement}
        onDecrement={handleDecrement}
        onRemove={handleRemove}
      />
    ),
    [handleIncrement, handleDecrement, handleRemove],
  );

  const keyExtractor = useCallback((item: CartItem) => item.productId, []);

  const title = itemCount === 0 ? 'Cart' : `Cart · ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`;

  return (
    <Container>
      <Stack.Screen options={{ title }} />

      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={
          items.length === 0
            ? { flex: 1 }
            : { paddingTop: 8, paddingBottom: insets.bottom + 100 }
        }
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
            <TotalLabel>Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</TotalLabel>
            <TotalAmount>${total.toFixed(2)}</TotalAmount>
          </TotalRow>
          <CheckoutButton onPress={handleCheckout}>
            <CheckoutLabel>Proceed to Checkout</CheckoutLabel>
          </CheckoutButton>
        </OrderFooter>
      )}
    </Container>
  );
}

const Container = styled.View`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.surface};
`;

const ItemCard = styled.View`
  flex-direction: row;
  background-color: ${({ theme }) => theme.colors.background};
  padding: ${({ theme }) => theme.spacing.md}px;
  gap: ${({ theme }) => theme.spacing.md}px;
`;

const ItemImage = styled(Image)`
  width: 80px;
  height: 80px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background-color: ${({ theme }) => theme.colors.surface};
  flex-shrink: 0;
`;

const ItemBody = styled.View`
  flex: 1;
  gap: ${({ theme }) => theme.spacing.sm}px;
  justify-content: space-between;
`;

const ItemTopRow = styled.View`
  flex-direction: row;
  align-items: flex-start;
  gap: ${({ theme }) => theme.spacing.sm}px;
`;

const ItemTitle = styled.Text`
  flex: 1;
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  color: ${({ theme }) => theme.colors.text.primary};
  line-height: 20px;
`;

const RemoveBtn = styled.TouchableOpacity`
  padding: 4px;
`;

const RemoveBtnLabel = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const ItemBottomRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

const PriceCol = styled.View`
  gap: 2px;
`;

const UnitPrice = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.md}px;
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  color: ${({ theme }) => theme.colors.primary};
`;

const LineTotal = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.xs}px;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const Stepper = styled.View`
  flex-direction: row;
  align-items: center;
  background-color: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.md}px;
`;

const StepBtn = styled.TouchableOpacity<{ disabled?: boolean }>`
  width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
  opacity: ${({ disabled }) => (disabled ? 0.35 : 1)};
`;

const StepBtnLabel = styled.Text<{ $disabled?: boolean }>`
  font-size: ${({ theme }) => theme.typography.size.md}px;
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  color: ${({ theme, $disabled }) =>
    $disabled ? theme.colors.text.disabled : theme.colors.primary};
`;

const StepCount = styled.Text`
  min-width: 28px;
  text-align: center;
  font-size: ${({ theme }) => theme.typography.size.md}px;
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const Separator = styled.View`
  height: 1px;
  background-color: ${({ theme }) => theme.colors.border};
`;

const EmptyState = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm}px;
  padding: ${({ theme }) => theme.spacing.xl}px;
`;

const EmptyIcon = styled.Text`
  font-size: 56px;
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
`;

const EmptyTitle = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.lg}px;
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const EmptySubtitle = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  color: ${({ theme }) => theme.colors.text.secondary};
  text-align: center;
`;

const BrowseButton = styled.TouchableOpacity`
  margin-top: ${({ theme }) => theme.spacing.md}px;
  padding-vertical: ${({ theme }) => theme.spacing.sm}px;
  padding-horizontal: ${({ theme }) => theme.spacing.xl}px;
  background-color: ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.radii.md}px;
`;

const BrowseLabel = styled.Text`
  color: ${({ theme }) => theme.colors.text.inverse};
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
`;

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
`;

const TotalRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

const TotalLabel = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const TotalAmount = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.lg}px;
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const CheckoutButton = styled.TouchableOpacity`
  background-color: ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.radii.md}px;
  padding-vertical: ${({ theme }) => theme.spacing.md}px;
  align-items: center;
`;

const CheckoutLabel = styled.Text`
  color: ${({ theme }) => theme.colors.text.inverse};
  font-size: ${({ theme }) => theme.typography.size.md}px;
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
`;
