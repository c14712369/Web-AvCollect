'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import {
  applyFavoriteDelta,
  buildTogglePayload,
  type FavoriteDelta,
} from '@/lib/favorites-payload';
import { seedQuery, type ServerSnapshot } from '@/lib/server-snapshot';

const QUERY_KEY = ['favorites'] as const;

type FavoritesWrite = FavoriteDelta | { op: 'replace'; codes: string[] };

const fetchFavorites = async (): Promise<string[]> => {
  const res = await fetch('/api/favorites');
  if (!res.ok) throw new Error('Failed to load favorites');
  return res.json();
};

const writeFavorites = async (payload: FavoritesWrite): Promise<void> => {
  const res = await fetch('/api/favorites', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to save favorites');
};

/** 尚未載入時的固定參照，避免每次 render 都換新陣列而觸發重算。 */
const NOT_LOADED: string[] = [];

export const useFavorites = (snapshot?: ServerSnapshot<string[]>) => {
  const queryClient = useQueryClient();
  const { data: favorites = NOT_LOADED } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: fetchFavorites,
    ...seedQuery(snapshot),
  });

  // mutate 參照固定，toggleFavorite 才不會每次 render 都換新，卡片的 memo 才有效
  const { mutate } = useMutation({
    mutationFn: writeFavorites,
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEY });
      const prev = queryClient.getQueryData<string[]>(QUERY_KEY);
      // 單筆增刪只動自己那一筆；清單尚未載入時也不會推論出空清單。
      queryClient.setQueryData(
        QUERY_KEY,
        payload.op === 'replace' ? payload.codes : applyFavoriteDelta(prev, payload)
      );
      return { prev };
    },
    onError: (_err, _payload, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(QUERY_KEY, ctx.prev);
    },
  });

  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);
  const isFavorite = useCallback((code: string) => favoriteSet.has(code), [favoriteSet]);

  const toggleFavorite = useCallback(
    (code: string) => {
      const cached = queryClient.getQueryData<string[]>(QUERY_KEY);
      mutate(buildTogglePayload(code, (cached ?? []).includes(code)));
    },
    [mutate, queryClient]
  );

  /** 單筆加入收藏（已收藏則不動）；新增片子時用。 */
  const addFavorite = useCallback(
    (code: string) => mutate({ op: 'add', code }),
    [mutate]
  );

  /** 整份覆蓋：僅供匯入使用，會清掉現有收藏。 */
  const replaceFavorites = useCallback(
    (codes: string[]) => mutate({ op: 'replace', codes }),
    [mutate]
  );

  return { favorites, toggleFavorite, isFavorite, addFavorite, replaceFavorites };
};
