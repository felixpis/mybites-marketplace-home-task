import { Image } from 'expo-image';
import React, { useCallback } from 'react';
import { Dimensions } from 'react-native';
import styled from 'styled-components/native';
import type { Product } from '../../../types';

const COLUMN_GAP = 8;
const SIDE_PADDING = 12;
const CARD_WIDTH =
  (Dimensions.get('window').width - SIDE_PADDING * 2 - COLUMN_GAP) / 2;

interface Props {
  product: Product;
  onPress: (id: string) => void;
}

export const ProductCard = React.memo(({ product, onPress }: Props) => {
  const handlePress = useCallback(() => onPress(product.id), [product.id, onPress]);

  const outOfStock = product.stock === 0;

  return (
    <Card onPress={handlePress} disabled={outOfStock}>
      <Thumbnail
        source={{ uri: product.image }}
        contentFit="cover"
        transition={200}
      />
      {outOfStock && (
        <StockBadge>
          <StockLabel>Out of stock</StockLabel>
        </StockBadge>
      )}
      <Info>
        <Title numberOfLines={2}>{product.title}</Title>
        <Row>
          <Price>${product.price.toFixed(2)}</Price>
          <Rating>★ {product.rating.toFixed(1)}</Rating>
        </Row>
        <Category>{product.category}</Category>
      </Info>
    </Card>
  );
});

ProductCard.displayName = 'ProductCard';

const Card = styled.TouchableOpacity<{ disabled: boolean }>`
  width: ${CARD_WIDTH}px;
  background-color: ${({ theme }) => theme.colors.background};
  border-radius: ${({ theme }) => theme.radii.lg}px;
  overflow: hidden;
  margin-bottom: ${COLUMN_GAP}px;
  opacity: ${({ disabled }) => (disabled ? 0.5 : 1)};
  elevation: 2;
  shadow-color: #000;
  shadow-offset: 0px 1px;
  shadow-opacity: 0.08;
  shadow-radius: 4px;
`;

const Thumbnail = styled(Image)`
  width: 100%;
  height: ${CARD_WIDTH}px;
  background-color: ${({ theme }) => theme.colors.surface};
`;

const StockBadge = styled.View`
  position: absolute;
  top: ${({ theme }) => theme.spacing.sm}px;
  right: ${({ theme }) => theme.spacing.sm}px;
  background-color: ${({ theme }) => theme.colors.error};
  border-radius: ${({ theme }) => theme.radii.sm}px;
  padding-vertical: 2px;
  padding-horizontal: ${({ theme }) => theme.spacing.xs}px;
`;

const StockLabel = styled.Text`
  color: ${({ theme }) => theme.colors.text.inverse};
  font-size: 10px;
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
`;

const Info = styled.View`
  padding: ${({ theme }) => theme.spacing.sm}px;
  gap: 4px;
`;

const Title = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  color: ${({ theme }) => theme.colors.text.primary};
  line-height: 18px;
`;

const Row = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

const Price = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.md}px;
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  color: ${({ theme }) => theme.colors.primary};
`;

const Rating = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.xs}px;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const Category = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.xs}px;
  color: ${({ theme }) => theme.colors.text.disabled};
`;
