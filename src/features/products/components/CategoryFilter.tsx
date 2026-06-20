import React, { useCallback } from 'react';
import { FlatList } from 'react-native';
import styled from 'styled-components/native';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import type { Category } from '../../../types';
import { categoryChanged, fetchProductsRequested } from '../productsSlice';
import { selectProductsQuery } from '../productsSelectors';

const CATEGORIES: Array<Category | null> = [
  null,
  'Electronics',
  'Clothing',
  'Books',
  'Home & Garden',
  'Sports',
  'Toys',
  'Beauty',
  'Food',
  'Automotive',
  'Other',
];

const LABELS: Record<string, string> = {
  null: 'All',
};

function getLabel(cat: Category | null): string {
  return cat === null ? 'All' : (LABELS[cat] ?? cat);
}

interface ChipProps {
  cat: Category | null;
  active: boolean;
  onPress: (cat: Category | null) => void;
}

const Chip = React.memo(({ cat, active, onPress }: ChipProps) => {
  const handlePress = useCallback(() => onPress(cat), [cat, onPress]);
  return (
    <ChipButton active={active} onPress={handlePress}>
      <ChipLabel active={active}>{getLabel(cat)}</ChipLabel>
    </ChipButton>
  );
});
Chip.displayName = 'Chip';

export const CategoryFilter = React.memo(() => {
  const dispatch = useAppDispatch();
  const activeCategory = useAppSelector((s) => selectProductsQuery(s).category);

  const handlePress = useCallback(
    (cat: Category | null) => {
      if (cat === activeCategory) return;
      dispatch(categoryChanged(cat));
      dispatch(fetchProductsRequested());
    },
    [dispatch, activeCategory],
  );

  return (
    <FlatList
      horizontal
      data={CATEGORIES}
      keyExtractor={(item) => String(item)}
      renderItem={({ item }) => (
        <Chip cat={item} active={item === activeCategory} onPress={handlePress} />
      )}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 8 }}
    />
  );
});

CategoryFilter.displayName = 'CategoryFilter';

const ChipButton = styled.TouchableOpacity<{ active: boolean }>`
  padding-vertical: ${({ theme }) => theme.spacing.xs}px;
  padding-horizontal: ${({ theme }) => theme.spacing.md}px;
  border-radius: ${({ theme }) => theme.radii.round}px;
  margin-right: ${({ theme }) => theme.spacing.sm}px;
  background-color: ${({ theme, active }) =>
    active ? theme.colors.primary : theme.colors.surface};
`;

const ChipLabel = styled.Text<{ active: boolean }>`
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  color: ${({ theme, active }) =>
    active ? theme.colors.text.inverse : theme.colors.text.primary};
`;
