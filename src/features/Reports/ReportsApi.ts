import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from '../../utils/baseQuery';
import type { 
  ReportsData, 
  ReportsFilters, 
  ExportReportRequest, 
  ExportReportResponse,
  FinancialSummary,
  CategorySpending,
  TimeSeriesData,
  FinancialInsight 
} from '../../types/user/types';

export const reportsApi = createApi({
  reducerPath: 'reportsApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Reports'],
  endpoints: (builder) => ({
    // Get comprehensive reports data
    getReportsData: builder.query<ReportsData, ReportsFilters | void>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters) {
          if (filters.dateRange && filters.dateRange !== 'custom') {
            params.append('dateRange', filters.dateRange);
          }
          if (filters.startDate) params.append('startDate', filters.startDate);
          if (filters.endDate) params.append('endDate', filters.endDate);
          if (filters.categories && filters.categories.length > 0) {
            params.append('categories', filters.categories.join(','));
          }
          if (filters.accounts && filters.accounts.length > 0) {
            params.append('accounts', filters.accounts.join(','));
          }
        }
        return {
          url: `/reports?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['Reports'],
    }),

    // Get financial summary only
    getFinancialSummary: builder.query<FinancialSummary, ReportsFilters | void>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters) {
          if (filters.dateRange && filters.dateRange !== 'custom') {
            params.append('dateRange', filters.dateRange);
          }
          if (filters.startDate) params.append('startDate', filters.startDate);
          if (filters.endDate) params.append('endDate', filters.endDate);
        }
        return {
          url: `/reports/summary?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['Reports'],
    }),

    // Get category spending breakdown
    getCategorySpending: builder.query<CategorySpending[], ReportsFilters | void>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters) {
          if (filters.dateRange && filters.dateRange !== 'custom') {
            params.append('dateRange', filters.dateRange);
          }
          if (filters.startDate) params.append('startDate', filters.startDate);
          if (filters.endDate) params.append('endDate', filters.endDate);
          if (filters.categories && filters.categories.length > 0) {
            params.append('categories', filters.categories.join(','));
          }
        }
        return {
          url: `/reports/categories?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['Reports'],
    }),

    // Get time series data for charts
    getTimeSeriesData: builder.query<TimeSeriesData[], ReportsFilters | void>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters) {
          if (filters.dateRange && filters.dateRange !== 'custom') {
            params.append('dateRange', filters.dateRange);
          }
          if (filters.startDate) params.append('startDate', filters.startDate);
          if (filters.endDate) params.append('endDate', filters.endDate);
        }
        return {
          url: `/reports/timeseries?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['Reports'],
    }),

    // Get financial insights
    getFinancialInsights: builder.query<FinancialInsight[], ReportsFilters | void>({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters) {
          if (filters.dateRange && filters.dateRange !== 'custom') {
            params.append('dateRange', filters.dateRange);
          }
          if (filters.startDate) params.append('startDate', filters.startDate);
          if (filters.endDate) params.append('endDate', filters.endDate);
        }
        return {
          url: `/reports/insights?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['Reports'],
    }),

    // Export reports
    exportReports: builder.mutation<ExportReportResponse, ExportReportRequest>({
      query: (exportRequest) => ({
        url: '/reports/export',
        method: 'POST',
        body: exportRequest,
      }),
    }),

    // Get available date ranges
    getDateRanges: builder.query<{ value: string; label: string }[], void>({
      query: () => ({
        url: '/reports/date-ranges',
        method: 'GET',
      }),
    }),

    // Get available categories for filtering
    getFilterCategories: builder.query<{ id: number; name: string; type: string }[], void>({
      query: () => ({
        url: '/reports/filter-categories',
        method: 'GET',
      }),
    }),

    // Get available accounts for filtering
    getFilterAccounts: builder.query<{ id: number; name: string; type: string }[], void>({
      query: () => ({
        url: '/reports/filter-accounts',
        method: 'GET',
      }),
    }),

    // Refresh reports data (force refetch)
    refreshReports: builder.mutation<void, ReportsFilters | void>({
      query: (filters) => ({
        url: '/reports/refresh',
        method: 'POST',
        body: filters || {},
      }),
      invalidatesTags: ['Reports'],
    }),
  }),
});

export const {
  useGetReportsDataQuery,
  useGetFinancialSummaryQuery,
  useGetCategorySpendingQuery,
  useGetTimeSeriesDataQuery,
  useGetFinancialInsightsQuery,
  useExportReportsMutation,
  useGetDateRangesQuery,
  useGetFilterCategoriesQuery,
  useGetFilterAccountsQuery,
  useRefreshReportsMutation,
} = reportsApi;