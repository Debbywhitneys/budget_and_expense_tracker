import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../utils/baseQuery';
import type { Category, CreateCategory, UpdateCategory, CategoryFilters, CategoryStats } from '../../types/user/types';

export const categoriesApi = createApi({
  reducerPath: 'categoriesApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Category'],
  endpoints: (builder) => ({
    // Get all categories with optional filtering
    getCategories: builder.query<Category[], CategoryFilters | void>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters) {
          if (filters.type && filters.type !== 'all') params.append('type', filters.type);
          if (filters.search) params.append('search', filters.search);
        }
        return {
          url: `/categories?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['Category'],
    }),

    // Get category by ID
    getCategory: builder.query<Category, number>({
      query: (id) => ({
        url: `/categories/${id}`,
        method: 'GET',
      }),
      providesTags: (_result, _error, id) => [{ type: 'Category', id }],
    }),

    // Get category statistics
    getCategoryStats: builder.query<CategoryStats, void>({
      query: () => ({
        url: '/categories/stats',
        method: 'GET',
      }),
    }),

    // Create new category
    createCategory: builder.mutation<Category, CreateCategory>({
      query: (category) => ({
        url: '/categories',
        method: 'POST',
        body: category,
      }),
      invalidatesTags: ['Category'],
    }),

    // Update category
    updateCategory: builder.mutation<Category, { id: number; data: UpdateCategory }>({
      query: ({ id, data }) => ({
        url: `/categories/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Category', id }, 'Category'],
    }),

    // Delete category
    deleteCategory: builder.mutation<{ success: boolean }, number>({
      query: (id) => ({
        url: `/categories/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'Category', id }, 'Category'],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetCategoryQuery,
  useGetCategoryStatsQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoriesApi;
