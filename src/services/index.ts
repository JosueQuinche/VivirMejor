import { isBackendConfigured } from '@/lib/env'
import { getSupabase } from '@/lib/supabase'
import { localCatalogApi } from './local/localCatalog'
import { localAdminApi, localSurveyApi, localUserApi } from './local/localUserData'
import {
  createSupabaseAdminApi,
  createSupabaseCatalogApi,
  createSupabaseSurveyApi,
  createSupabaseUserApi,
} from './supabase/supabaseApi'
import type { AdminApi, CatalogApi, SurveyApi, UserDataApi } from './types'

/**
 * Punto único de acceso a datos. Sin Supabase configurado todo funciona con datos de ejemplo
 * en el navegador; con Supabase, el catálogo viene de la base de datos y los datos del usuario
 * se guardan en su cuenta (o en el navegador mientras usa el modo invitado).
 */
export const catalogApi: CatalogApi = isBackendConfigured
  ? createSupabaseCatalogApi(getSupabase)
  : localCatalogApi

export function getUserApi(userId: string | null): UserDataApi {
  return isBackendConfigured && userId ? createSupabaseUserApi(getSupabase, userId) : localUserApi
}

export function getAdminApi(): AdminApi {
  return isBackendConfigured ? createSupabaseAdminApi(getSupabase) : localAdminApi
}

export function getSurveyApi(userId: string | null): SurveyApi {
  return isBackendConfigured ? createSupabaseSurveyApi(getSupabase, userId) : localSurveyApi
}

export type { AdminApi, CatalogApi, SurveyApi, UserDataApi } from './types'
