import React, { useCallback } from 'react';
import styled from 'styled-components/native';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { searchChanged } from '../productsSlice';
import { selectProductsQuery } from '../productsSelectors';

export const SearchBar = React.memo(() => {
  const dispatch = useAppDispatch();
  const search = useAppSelector((s) => selectProductsQuery(s).search);

  const handleChange = useCallback(
    (text: string) => {
      dispatch(searchChanged(text));
    },
    [dispatch],
  );

  const handleClear = useCallback(() => {
    dispatch(searchChanged(''));
  }, [dispatch]);

  return (
    <Container>
      <Input
        value={search}
        onChangeText={handleChange}
        placeholder="Search products…"
        placeholderTextColor="#9E9E9E"
        returnKeyType="search"
        clearButtonMode="while-editing"
        autoCapitalize="none"
        autoCorrect={false}
      />
      {search.length > 0 && (
        <ClearButton onPress={handleClear}>
          <ClearText>✕</ClearText>
        </ClearButton>
      )}
    </Container>
  );
});

SearchBar.displayName = 'SearchBar';

const Container = styled.View`
  flex-direction: row;
  align-items: center;
  background-color: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.radii.md}px;
  padding-horizontal: ${({ theme }) => theme.spacing.md}px;
  margin-horizontal: ${({ theme }) => theme.spacing.md}px;
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
  height: 44px;
`;

const Input = styled.TextInput`
  flex: 1;
  font-size: ${({ theme }) => theme.typography.size.md}px;
  color: ${({ theme }) => theme.colors.text.primary};
`;

const ClearButton = styled.TouchableOpacity`
  padding: ${({ theme }) => theme.spacing.xs}px;
`;

const ClearText = styled.Text`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.size.sm}px;
`;
