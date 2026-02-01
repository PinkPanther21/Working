import { useState, useCallback } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

interface UseInfiniteScrollOptions<T> {
  fetchFunction: (params: Record<string, any>) => Promise<{ data: T[]; meta: {current_page: number; last_page: number; total:number} }>;
  initialParams?: Record<string, any>;
  data: T[];
  setData: (newData: T[] | ((prev: T[]) => T[])) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
  threshold?: number; // to trigger load 
}

interface UseInfiniteScrollReturn {
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  loadMore: () => Promise<void>;
  isLoadingMore: boolean;
  hasMore: boolean;
  setHasMore: (hasMore: boolean) => void;
}

export function useInfiniteScroll<T>({
  fetchFunction,
  initialParams = {},
  data,
  setData,
  loading,
  setLoading,
  threshold = 100,
}: UseInfiniteScrollOptions<T>): UseInfiniteScrollReturn&{reset: ()=> void} {
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [nextPage, setNextPage] = useState(1);
  const reset = useCallback(()=>{ 
    setNextPage(1); setHasMore(true); setIsLoadingMore(false); 
  },[])

  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore || loading) return;

    setIsLoadingMore(true);
    try {
      const params = { ...initialParams, page: nextPage };
      const response = await fetchFunction(params);
      const newData: T[] = Array.isArray(response.data) ? response.data : [];
      
      if (newData.length > 0) {       
        setData(prev => [...prev, ...newData]);
        setNextPage(prev => prev + 1);
        setHasMore(response.meta.current_page < response.meta.last_page);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error loading more data:', error);
      setHasMore(false);
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, hasMore, loading, fetchFunction, initialParams, data, setData, nextPage]);

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    
    const isCloseToBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - threshold;//height calculated when reached at bottom of screen
    
    if (isCloseToBottom) {
      loadMore();
    }
  }, [loadMore, threshold]);

  return {
    onScroll,
    loadMore,
    isLoadingMore,
    hasMore,
    setHasMore,
    reset,
  };
}