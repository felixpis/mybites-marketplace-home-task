import { useRouter } from "expo-router"
import React, { useCallback, useEffect, useState } from "react"
import { ActivityIndicator, FlatList, Modal } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import styled from "styled-components/native"
import { selectCartItemCount } from "../../../features/cart/cartSelectors"
import { useAppDispatch, useAppSelector } from "../../../store/hooks"
import type { SortOption } from "../../../types"
import { CategoryFilter } from "../components/CategoryFilter"
import { ProductCard } from "../components/ProductCard"
import { SearchBar } from "../components/SearchBar"
import { selectAllProducts, selectHasMore, selectProductsError, selectProductsQuery, selectProductsStatus, selectProductsTotal } from "../productsSelectors"
import { fetchProductsRequested, loadMoreRequested, sortChanged } from "../productsSlice"

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low → High" },
  { value: "price_desc", label: "Price: High → Low" },
  { value: "name_asc", label: "Name A–Z" },
  { value: "name_desc", label: "Name Z–A" },
]

const COLUMN_GAP = 8
const SIDE_PADDING = 12

export function ProductListScreen() {
  const dispatch = useAppDispatch()
  const router = useRouter()

  const products = useAppSelector(selectAllProducts)
  const status = useAppSelector(selectProductsStatus)
  const error = useAppSelector(selectProductsError)
  const hasMore = useAppSelector(selectHasMore)
  const total = useAppSelector(selectProductsTotal)
  const { sort } = useAppSelector(selectProductsQuery)
  const cartCount = useAppSelector(selectCartItemCount)

  const [sortModalVisible, setSortModalVisible] = useState(false)

  useEffect(() => {
    dispatch(fetchProductsRequested())
  }, [dispatch])

  const handleProductPress = useCallback(
    (id: string) => {
      router.push({ pathname: "/product/[id]", params: { id } })
    },
    [router],
  )

  const handleEndReached = useCallback(() => {
    if (hasMore && status === "success") {
      dispatch(loadMoreRequested())
    }
  }, [dispatch, hasMore, status])

  const handleRefresh = useCallback(() => {
    dispatch(fetchProductsRequested())
  }, [dispatch])

  const handleSortSelect = useCallback(
    (value: SortOption) => {
      setSortModalVisible(false)
      dispatch(sortChanged(value))
      dispatch(fetchProductsRequested())
    },
    [dispatch],
  )

  const sortLabel = SORT_OPTIONS.find((o) => o.value === sort)?.label ?? "Sort"

  const renderItem = useCallback(({ item }: { item: (typeof products)[0] }) => <ProductCard product={item} onPress={handleProductPress} />, [handleProductPress])

  const keyExtractor = useCallback((item: (typeof products)[0]) => item.id, [])

  const ListHeader = (
    <Header>
      <TopBar>
        <AppTitle>Marketplace</AppTitle>
        <CartButton onPress={() => router.push("/cart")}>
          <CartIcon>🛒</CartIcon>
          {cartCount > 0 && (
            <CartBadge>
              <CartBadgeLabel>{cartCount > 99 ? "99+" : cartCount}</CartBadgeLabel>
            </CartBadge>
          )}
        </CartButton>
      </TopBar>
      <SearchBar />
      <CategoryFilter />
      <MetaRow>
        <ResultCount>{status === "loading" ? "Loading…" : `${total.toLocaleString()} products`}</ResultCount>
        <SortButton onPress={() => setSortModalVisible(true)}>
          <SortButtonLabel>{sortLabel} ▾</SortButtonLabel>
        </SortButton>
      </MetaRow>
    </Header>
  )

  // Fixed-height footer prevents a layout jump when the spinner disappears
  // and new items are added in the same render cycle.
  const ListFooter = <FooterSpinner>{status === "loadingMore" && <ActivityIndicator color="#FF6B35" />}</FooterSpinner>

  const ListEmpty =
    status === "loading" ? (
      <CenteredView>
        <ActivityIndicator size="large" color="#FF6B35" />
      </CenteredView>
    ) : status === "error" ? (
      <CenteredView>
        <StateText>Something went wrong</StateText>
        <StateSubText>{error}</StateSubText>
        <RetryButton onPress={handleRefresh}>
          <RetryLabel>Retry</RetryLabel>
        </RetryButton>
      </CenteredView>
    ) : status === "success" ? (
      <CenteredView>
        <StateText>No products found</StateText>
        <StateSubText>Try adjusting your search or filters</StateSubText>
      </CenteredView>
    ) : null

  return (
    <Container>
      <FlatList
        data={products}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        numColumns={2}
        columnWrapperStyle={{ gap: COLUMN_GAP, paddingHorizontal: SIDE_PADDING }}
        ListHeaderComponent={ListHeader}
        ListFooterComponent={ListFooter}
        ListEmptyComponent={ListEmpty}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        refreshing={status === "loading"}
        onRefresh={handleRefresh}
        initialNumToRender={10}
        windowSize={10}
        showsVerticalScrollIndicator={false}
      />

      <Modal visible={sortModalVisible} transparent animationType="fade" onRequestClose={() => setSortModalVisible(false)}>
        <ModalOverlay onPress={() => setSortModalVisible(false)}>
          <ModalSheet>
            <ModalTitle>Sort by</ModalTitle>
            {SORT_OPTIONS.map((option) => (
              <SortOptionRow key={option.value} onPress={() => handleSortSelect(option.value)}>
                <SortOptionLabel active={option.value === sort}>{option.label}</SortOptionLabel>
                {option.value === sort && <ActiveDot />}
              </SortOptionRow>
            ))}
          </ModalSheet>
        </ModalOverlay>
      </Modal>
    </Container>
  )
}

const Container = styled(SafeAreaView)`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.surface};
`

const Header = styled.View`
  padding-top: ${({ theme }) => theme.spacing.md}px;
`

const TopBar = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding-horizontal: ${({ theme }) => theme.spacing.md}px;
  padding-bottom: ${({ theme }) => theme.spacing.sm}px;
`

const AppTitle = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.xl}px;
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
`

const CartButton = styled.TouchableOpacity`
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
`

const CartIcon = styled.Text`
  font-size: 22px;
`

const CartBadge = styled.View`
  position: absolute;
  top: 0;
  right: 0;
  min-width: 18px;
  height: 18px;
  border-radius: 9px;
  background-color: ${({ theme }) => theme.colors.primary};
  align-items: center;
  justify-content: center;
  padding-horizontal: 3px;
`

const CartBadgeLabel = styled.Text`
  font-size: 10px;
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  color: ${({ theme }) => theme.colors.text.inverse};
`

const MetaRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding-horizontal: ${({ theme }) => theme.spacing.md}px;
  padding-bottom: ${({ theme }) => theme.spacing.sm}px;
`

const ResultCount = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  color: ${({ theme }) => theme.colors.text.secondary};
`

const SortButton = styled.TouchableOpacity`
  padding-vertical: ${({ theme }) => theme.spacing.xs}px;
  padding-horizontal: ${({ theme }) => theme.spacing.sm}px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background-color: ${({ theme }) => theme.colors.background};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
`

const SortButtonLabel = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  color: ${({ theme }) => theme.colors.text.primary};
  font-weight: ${({ theme }) => theme.typography.weight.medium};
`

const CenteredView = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
  padding-top: 80px;
  gap: ${({ theme }) => theme.spacing.sm}px;
`

const StateText = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.lg}px;
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
`

const StateSubText = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.sm}px;
  color: ${({ theme }) => theme.colors.text.secondary};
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

const FooterSpinner = styled.View`
  height: 56px;
  align-items: center;
  justify-content: center;
`

const ModalOverlay = styled.Pressable`
  flex: 1;
  background-color: rgba(0, 0, 0, 0.4);
  justify-content: flex-end;
`

const ModalSheet = styled.View`
  background-color: ${({ theme }) => theme.colors.background};
  border-top-left-radius: ${({ theme }) => theme.radii.xl}px;
  border-top-right-radius: ${({ theme }) => theme.radii.xl}px;
  padding: ${({ theme }) => theme.spacing.lg}px;
  gap: ${({ theme }) => theme.spacing.xs}px;
`

const ModalTitle = styled.Text`
  font-size: ${({ theme }) => theme.typography.size.lg}px;
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
`

const SortOptionRow = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding-vertical: ${({ theme }) => theme.spacing.md}px;
  border-bottom-width: 1px;
  border-bottom-color: ${({ theme }) => theme.colors.border};
`

const SortOptionLabel = styled.Text<{ active: boolean }>`
  font-size: ${({ theme }) => theme.typography.size.md}px;
  color: ${({ theme, active }) => (active ? theme.colors.primary : theme.colors.text.primary)};
  font-weight: ${({ theme, active }) => (active ? theme.typography.weight.semibold : theme.typography.weight.regular)};
`

const ActiveDot = styled.View`
  width: 8px;
  height: 8px;
  border-radius: 4px;
  background-color: ${({ theme }) => theme.colors.primary};
`
