import { useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import { ActivityIndicator } from 'react-native';
import styled from 'styled-components/native';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { placeOrderRequested, resetOrder } from '../orderSlice';

export function OrderScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { status, order, error } = useAppSelector((s) => s.order);

  const handleRetry = useCallback(() => {
    dispatch(placeOrderRequested());
  }, [dispatch]);

  const handleContinue = useCallback(() => {
    dispatch(resetOrder());
    router.dismissAll();
  }, [dispatch, router]);

  if (status === 'placing') {
    return (
      <Center>
        <ActivityIndicator size="large" color="#FF6B35" />
        <PlacingText>Placing your order…</PlacingText>
      </Center>
    );
  }

  if (status === 'success' && order) {
    const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
    return (
      <Center>
        <SuccessIcon>✓</SuccessIcon>
        <SuccessTitle>Order Placed!</SuccessTitle>
        <OrderId>{order.id}</OrderId>
        <SummaryRow>
          <SummaryLabel>
            {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </SummaryLabel>
          <SummaryTotal>${order.total.toFixed(2)}</SummaryTotal>
        </SummaryRow>
        <ItemList>
          {order.items.map((item) => (
            <ItemRow key={item.productId}>
              <ItemTitle numberOfLines={1}>{item.snapshot.title}</ItemTitle>
              <ItemQty>×{item.quantity}</ItemQty>
            </ItemRow>
          ))}
        </ItemList>
        <ContinueButton onPress={handleContinue}>
          <ContinueLabel>Continue Shopping</ContinueLabel>
        </ContinueButton>
      </Center>
    );
  }

  if (status === 'error') {
    return (
      <Center>
        <ErrorIcon>✕</ErrorIcon>
        <ErrorTitle>Order Failed</ErrorTitle>
        <ErrorMessage>{error}</ErrorMessage>
        <RetryButton onPress={handleRetry}>
          <RetryLabel>Try Again</RetryLabel>
        </RetryButton>
        <BackButton onPress={() => router.back()}>
          <BackLabel>Back to Cart</BackLabel>
        </BackButton>
      </Center>
    );
  }

  return null;
}

const Center = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background-color: ${({ theme }) => theme.colors.background};
  gap: ${({ theme }) => theme.spacing.md}px;
`;

const PlacingText = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.md}px;
  color: ${({ theme }) => theme.colors.text.secondary};
  margin-top: ${({ theme }) => theme.spacing.sm}px;
`;

const SuccessIcon = styled.Text`
  font-size: 64px;
  color: ${({ theme }) => theme.colors.success};
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  width: 96px;
  height: 96px;
  border-radius: 48px;
  text-align: center;
  line-height: 96px;
  background-color: #e8f5e9;
  overflow: hidden;
`;

const SuccessTitle = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.xl}px;
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const OrderId = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  color: ${({ theme }) => theme.colors.text.secondary};
  letter-spacing: 1px;
`;

const SummaryRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md}px;
  margin-top: ${({ theme }) => theme.spacing.sm}px;
`;

const SummaryLabel = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const SummaryTotal = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.lg}px;
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const ItemList = styled.View`
  width: 100%;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background-color: ${({ theme }) => theme.colors.surface};
  padding: ${({ theme }) => theme.spacing.md}px;
  gap: ${({ theme }) => theme.spacing.sm}px;
`;

const ItemRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

const ItemTitle = styled.Text`
  flex: 1;
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  color: ${({ theme }) => theme.colors.text.primary};
`;

const ItemQty = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  color: ${({ theme }) => theme.colors.text.secondary};
  margin-left: ${({ theme }) => theme.spacing.sm}px;
`;

const ContinueButton = styled.TouchableOpacity`
  width: 100%;
  background-color: ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.radii.md}px;
  padding-vertical: ${({ theme }) => theme.spacing.md}px;
  align-items: center;
  margin-top: ${({ theme }) => theme.spacing.md}px;
`;

const ContinueLabel = styled.Text`
  color: ${({ theme }) => theme.colors.text.inverse};
  font-size: ${({ theme }) => theme.typography.size.md}px;
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
`;

const ErrorIcon = styled.Text`
  font-size: 48px;
  color: ${({ theme }) => theme.colors.error};
  width: 96px;
  height: 96px;
  border-radius: 48px;
  text-align: center;
  line-height: 96px;
  background-color: #fde8e8;
  overflow: hidden;
`;

const ErrorTitle = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.xl}px;
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const ErrorMessage = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  color: ${({ theme }) => theme.colors.text.secondary};
  text-align: center;
`;

const RetryButton = styled.TouchableOpacity`
  width: 100%;
  background-color: ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.radii.md}px;
  padding-vertical: ${({ theme }) => theme.spacing.md}px;
  align-items: center;
  margin-top: ${({ theme }) => theme.spacing.md}px;
`;

const RetryLabel = styled.Text`
  color: ${({ theme }) => theme.colors.text.inverse};
  font-size: ${({ theme }) => theme.typography.size.md}px;
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
`;

const BackButton = styled.TouchableOpacity`
  width: 100%;
  border-radius: ${({ theme }) => theme.radii.md}px;
  padding-vertical: ${({ theme }) => theme.spacing.md}px;
  align-items: center;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
`;

const BackLabel = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.md}px;
  color: ${({ theme }) => theme.colors.text.primary};
  font-weight: ${({ theme }) => theme.typography.weight.medium};
`;
