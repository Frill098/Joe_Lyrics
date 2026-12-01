import { describe, it, expect, vi, afterEach } from 'vitest'
import { apiSuccess, apiError, handleApiError } from '@/lib/api-response'
import { apiFetch, getApiError, ApiError } from '@/lib/api-client'

afterEach(() => vi.unstubAllGlobals())

const stubFetch = (response: Response | Error) =>
  vi.stubGlobal('fetch', vi.fn(async () => { if (response instanceof Error) throw response; return response }))

describe('format de réponse serveur (lib/api-response)', () => {
  it('succès : { data }, sans message ni champ « success »', async () => {
    expect(await apiSuccess({ a: 1 }).json()).toEqual({ data: { a: 1 } })
  })

  it('succès avec message : { data, message } et statut personnalisé', async () => {
    const res = apiSuccess({ id: 1 }, 'Créé', 201)
    expect(res.status).toBe(201)
    expect(await res.json()).toEqual({ data: { id: 1 }, message: 'Créé' })
  })

  it('erreur : { error } et { error, errors } pour les champs', async () => {
    expect(await apiError('Introuvable', 404).json()).toEqual({ error: 'Introuvable' })
    const res = apiError('Données invalides', 400, { slug: ['Déjà utilisé'] })
    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ error: 'Données invalides', errors: { slug: ['Déjà utilisé'] } })
  })

  it('handleApiError : message générique au client, détail dans les logs seulement', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = handleApiError(new Error('connection to db-prod.internal refused'), 'GET /x', 'Erreur lors du chargement')
    expect(res.status).toBe(500)
    const body = JSON.stringify(await res.json())
    expect(body).toContain('Erreur lors du chargement')
    expect(body).not.toContain('db-prod')
    expect(spy).toHaveBeenCalled()
    spy.mockRestore()
  })
})

describe('apiFetch (lib/api-client)', () => {
  it('renvoie le corps { data, message } en cas de succès', async () => {
    stubFetch(Response.json({ data: { id: 3 }, message: 'ok' }))
    expect(await apiFetch<{ id: number }>('/api/x')).toEqual({ data: { id: 3 }, message: 'ok' })
  })

  it('« Slug déjà utilisé » remonte tel quel dans l’ApiError', async () => {
    stubFetch(Response.json({ error: 'Ce slug est déjà utilisé' }, { status: 409 }))
    const error = await apiFetch('/api/x').catch(e => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toBe('Ce slug est déjà utilisé')
    expect(error.status).toBe(409)
  })

  it('préfère le premier message de champ à « Données invalides »', async () => {
    stubFetch(Response.json({ error: 'Données invalides', errors: { email: ['Email invalide'] } }, { status: 400 }))
    const error = await apiFetch('/api/x').catch(e => e)
    expect(error.message).toBe('Email invalide')
    expect(error.fieldErrors).toEqual({ email: ['Email invalide'] })
  })

  it('corps non JSON : message de repli avec le statut', async () => {
    stubFetch(new Response('<html>502</html>', { status: 502 }))
    const error = await apiFetch('/api/x').catch(e => e)
    expect(error.message).toBe('Erreur 502')
  })

  it('panne réseau : message français', async () => {
    stubFetch(new TypeError('fetch failed'))
    const error = await apiFetch('/api/x').catch(e => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toMatch(/joindre le serveur/)
    expect(error.status).toBe(0)
  })

  it('laisse passer l’annulation (AbortError) sans la masquer', async () => {
    stubFetch(new DOMException('aborted', 'AbortError'))
    const error = await apiFetch('/api/x').catch(e => e)
    expect(error.name).toBe('AbortError')
  })

  it('getApiError : message de l’erreur, sinon repli', () => {
    expect(getApiError(new ApiError('Non', 403))).toBe('Non')
    expect(getApiError('???', 'Repli')).toBe('Repli')
  })
})
